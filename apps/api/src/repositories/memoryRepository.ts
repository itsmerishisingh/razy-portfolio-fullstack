import { randomUUID } from 'node:crypto';
import {
  badgeFor,
  type ConnectRepository,
  type ConversationRecord,
  type ConversationSummary,
  type MessageRecord,
  type OtpPurpose,
  type OtpRecord,
  type ProfileCard,
  type ProfileRecord,
  type Role,
  type UserRecord,
} from './types';

/**
 * In-memory repository. Used by tests (no database needed) and nowhere in
 * production — src/index.ts only wires PgRepository, or no repository at
 * all (honest 503s) when DATABASE_URL is unset.
 */
export class MemoryRepository implements ConnectRepository {
  users = new Map<string, UserRecord>();
  profiles = new Map<string, ProfileRecord>(); // by userId
  otps: OtpRecord[] = [];
  follows = new Set<string>(); // `${followerId}->${followingId}`
  saves = new Set<string>(); // `${userId}->${targetUserId}`
  conversations = new Map<string, ConversationRecord>();
  messages: MessageRecord[] = [];

  private card(profile: ProfileRecord, viewerId: string | null): ProfileCard {
    const user = this.users.get(profile.userId);
    let followersCount = 0;
    let followingCount = 0;
    for (const pair of this.follows) {
      const [follower, following] = pair.split('->');
      if (following === profile.userId) followersCount += 1;
      if (follower === profile.userId) followingCount += 1;
    }
    const card: ProfileCard = {
      userId: profile.userId,
      username: profile.username,
      displayName: profile.displayName,
      role: profile.role,
      badge: badgeFor(user?.isAdmin ?? false, profile.role),
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
      followersCount,
      followingCount,
    };
    if (viewerId) {
      card.isFollowing = this.follows.has(`${viewerId}->${profile.userId}`);
      card.isSaved = this.saves.has(`${viewerId}->${profile.userId}`);
    }
    return card;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const needle = email.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === needle) return user;
    }
    return null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    return this.users.get(id) ?? null;
  }

  async createUser(input: { name: string; email: string; passwordHash: string }): Promise<UserRecord> {
    const now = new Date();
    const user: UserRecord = {
      id: randomUUID(),
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      emailVerifiedAt: null,
      isAdmin: false,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(user.id, user);
    return user;
  }

  async setEmailVerified(userId: string, at: Date): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.emailVerifiedAt = at;
      user.updatedAt = at;
    }
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.passwordHash = passwordHash;
      user.updatedAt = new Date();
    }
  }

  async createOtp(input: {
    userId: string;
    purpose: OtpPurpose;
    codeHash: string;
    expiresAt: Date;
    createdAt: Date;
  }): Promise<OtpRecord> {
    const otp: OtpRecord = {
      id: randomUUID(),
      userId: input.userId,
      purpose: input.purpose,
      codeHash: input.codeHash,
      expiresAt: input.expiresAt,
      usedAt: null,
      attempts: 0,
      createdAt: input.createdAt,
    };
    this.otps.push(otp);
    return otp;
  }

  async latestOtp(userId: string, purpose: OtpPurpose): Promise<OtpRecord | null> {
    const matches = this.otps.filter((otp) => otp.userId === userId && otp.purpose === purpose);
    return matches.length ? matches[matches.length - 1] : null;
  }

  async incrementOtpAttempts(otpId: string): Promise<number> {
    const otp = this.otps.find((entry) => entry.id === otpId);
    if (!otp) return 0;
    otp.attempts += 1;
    return otp.attempts;
  }

  async markOtpUsed(otpId: string, at: Date): Promise<void> {
    const otp = this.otps.find((entry) => entry.id === otpId);
    if (otp && !otp.usedAt) otp.usedAt = at;
  }

  async invalidateOtps(userId: string, purpose: OtpPurpose, at: Date): Promise<void> {
    for (const otp of this.otps) {
      if (otp.userId === userId && otp.purpose === purpose && !otp.usedAt) otp.usedAt = at;
    }
  }

  async findProfileByUserId(userId: string): Promise<ProfileRecord | null> {
    return this.profiles.get(userId) ?? null;
  }

  async findProfileByUsername(username: string): Promise<ProfileRecord | null> {
    const needle = username.toLowerCase();
    for (const profile of this.profiles.values()) {
      if (profile.username.toLowerCase() === needle) return profile;
    }
    return null;
  }

  async usernameExists(username: string): Promise<boolean> {
    return (await this.findProfileByUsername(username)) !== null;
  }

  async createProfile(input: {
    userId: string;
    username: string;
    displayName: string;
    role: Role;
    bio: string | null;
  }): Promise<ProfileRecord> {
    const now = new Date();
    const profile: ProfileRecord = {
      userId: input.userId,
      username: input.username.toLowerCase(),
      displayName: input.displayName,
      role: input.role,
      bio: input.bio,
      avatarUrl: null,
      createdAt: now,
      updatedAt: now,
    };
    this.profiles.set(profile.userId, profile);
    return profile;
  }

  async getProfileCard(username: string, viewerId: string | null): Promise<ProfileCard | null> {
    const profile = await this.findProfileByUsername(username);
    return profile ? this.card(profile, viewerId) : null;
  }

  async searchProfiles(input: {
    q: string;
    role: Role | null;
    viewerId: string | null;
    limit: number;
  }): Promise<ProfileCard[]> {
    const needle = input.q.trim().toLowerCase();
    return [...this.profiles.values()]
      .filter((profile) => !input.role || profile.role === input.role)
      .filter(
        (profile) =>
          !needle ||
          profile.username.toLowerCase().includes(needle) ||
          profile.displayName.toLowerCase().includes(needle),
      )
      .slice(0, input.limit)
      .map((profile) => this.card(profile, input.viewerId));
  }

  async feedProfiles(input: { role: Role | null; viewerId: string | null; limit: number }): Promise<ProfileCard[]> {
    return [...this.profiles.values()]
      .filter((profile) => !input.role || profile.role === input.role)
      .filter((profile) => profile.userId !== input.viewerId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, input.limit)
      .map((profile) => this.card(profile, input.viewerId));
  }

  async follow(followerId: string, followingId: string): Promise<void> {
    this.follows.add(`${followerId}->${followingId}`);
  }

  async unfollow(followerId: string, followingId: string): Promise<void> {
    this.follows.delete(`${followerId}->${followingId}`);
  }

  async listFollowing(userId: string): Promise<ProfileCard[]> {
    const ids = [...this.follows]
      .filter((pair) => pair.startsWith(`${userId}->`))
      .map((pair) => pair.split('->')[1]);
    return ids
      .map((id) => this.profiles.get(id))
      .filter((profile): profile is ProfileRecord => Boolean(profile))
      .map((profile) => this.card(profile, userId));
  }

  async save(userId: string, targetUserId: string): Promise<void> {
    this.saves.add(`${userId}->${targetUserId}`);
  }

  async unsave(userId: string, targetUserId: string): Promise<void> {
    this.saves.delete(`${userId}->${targetUserId}`);
  }

  async listSaved(userId: string): Promise<ProfileCard[]> {
    const ids = [...this.saves]
      .filter((pair) => pair.startsWith(`${userId}->`))
      .map((pair) => pair.split('->')[1]);
    return ids
      .map((id) => this.profiles.get(id))
      .filter((profile): profile is ProfileRecord => Boolean(profile))
      .map((profile) => this.card(profile, userId));
  }

  async findConversationBetween(a: string, b: string): Promise<ConversationRecord | null> {
    for (const conversation of this.conversations.values()) {
      if (conversation.participantIds.includes(a) && conversation.participantIds.includes(b)) {
        return conversation;
      }
    }
    return null;
  }

  async createConversation(a: string, b: string): Promise<ConversationRecord> {
    const now = new Date();
    const conversation: ConversationRecord = {
      id: randomUUID(),
      participantIds: [a, b],
      createdAt: now,
      updatedAt: now,
    };
    this.conversations.set(conversation.id, conversation);
    return conversation;
  }

  async getConversation(id: string): Promise<ConversationRecord | null> {
    return this.conversations.get(id) ?? null;
  }

  async conversationSummary(id: string, viewerId: string): Promise<ConversationSummary | null> {
    const conversation = this.conversations.get(id);
    if (!conversation) return null;
    const otherId = conversation.participantIds.find((participant) => participant !== viewerId);
    if (!otherId) return null;
    const otherProfile = this.profiles.get(otherId);
    if (!otherProfile) return null;
    const messages = this.messages.filter((message) => message.conversationId === id);
    return {
      id: conversation.id,
      otherUser: this.card(otherProfile, viewerId),
      lastMessage: messages.length ? messages[messages.length - 1] : null,
      updatedAt: conversation.updatedAt,
    };
  }

  async listConversations(userId: string): Promise<ConversationSummary[]> {
    const mine = [...this.conversations.values()]
      .filter((conversation) => conversation.participantIds.includes(userId))
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    const summaries: ConversationSummary[] = [];
    for (const conversation of mine) {
      const summary = await this.conversationSummary(conversation.id, userId);
      if (summary) summaries.push(summary);
    }
    return summaries;
  }

  async listMessages(conversationId: string, limit: number): Promise<MessageRecord[]> {
    return this.messages
      .filter((message) => message.conversationId === conversationId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .slice(-limit);
  }

  async createMessage(input: { conversationId: string; senderId: string; body: string }): Promise<MessageRecord> {
    const message: MessageRecord = {
      id: randomUUID(),
      conversationId: input.conversationId,
      senderId: input.senderId,
      body: input.body,
      createdAt: new Date(),
    };
    this.messages.push(message);
    const conversation = this.conversations.get(input.conversationId);
    if (conversation) conversation.updatedAt = message.createdAt;
    return message;
  }
}
