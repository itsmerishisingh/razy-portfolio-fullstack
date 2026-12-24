/**
 * Repository layer abstraction.
 *
 * Services depend only on this interface. Production uses PgRepository
 * (parameterized SQL against Supabase Postgres); unit/integration tests use
 * MemoryRepository, so the whole API is testable with no database.
 */

export type Role = 'developer' | 'client';
export type Badge = 'client' | 'developer' | 'admin';
export type OtpPurpose = 'verify' | 'reset';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  emailVerifiedAt: Date | null;
  isAdmin: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfileRecord {
  userId: string;
  username: string;
  displayName: string;
  role: Role;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Public profile shape returned by search / feed / profile / lists. */
export interface ProfileCard {
  userId: string;
  username: string;
  displayName: string;
  role: Role;
  badge: Badge;
  bio: string | null;
  avatarUrl: string | null;
  followersCount: number;
  followingCount: number;
  isFollowing?: boolean;
  isSaved?: boolean;
}

export interface OtpRecord {
  id: string;
  userId: string;
  purpose: OtpPurpose;
  codeHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  attempts: number;
  createdAt: Date;
}

export interface ConversationRecord {
  id: string;
  participantIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationSummary {
  id: string;
  otherUser: ProfileCard;
  lastMessage: MessageRecord | null;
  updatedAt: Date;
}

export interface MessageRecord {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: Date;
}

export interface ConnectRepository {
  // --- users ---------------------------------------------------------------
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(input: { name: string; email: string; passwordHash: string }): Promise<UserRecord>;
  setEmailVerified(userId: string, at: Date): Promise<void>;
  updatePassword(userId: string, passwordHash: string): Promise<void>;

  // --- OTP -----------------------------------------------------------------
  createOtp(input: {
    userId: string;
    purpose: OtpPurpose;
    codeHash: string;
    expiresAt: Date;
    createdAt: Date;
  }): Promise<OtpRecord>;
  latestOtp(userId: string, purpose: OtpPurpose): Promise<OtpRecord | null>;
  incrementOtpAttempts(otpId: string): Promise<number>;
  markOtpUsed(otpId: string, at: Date): Promise<void>;
  /** Mark every still-unused OTP for (user, purpose) as used (superseded). */
  invalidateOtps(userId: string, purpose: OtpPurpose, at: Date): Promise<void>;

  // --- profiles --------------------------------------------------------------
  findProfileByUserId(userId: string): Promise<ProfileRecord | null>;
  findProfileByUsername(username: string): Promise<ProfileRecord | null>;
  usernameExists(username: string): Promise<boolean>;
  createProfile(input: {
    userId: string;
    username: string;
    displayName: string;
    role: Role;
    bio: string | null;
  }): Promise<ProfileRecord>;
  getProfileCard(username: string, viewerId: string | null): Promise<ProfileCard | null>;
  searchProfiles(input: {
    q: string;
    role: Role | null;
    viewerId: string | null;
    limit: number;
  }): Promise<ProfileCard[]>;
  feedProfiles(input: { role: Role | null; viewerId: string | null; limit: number }): Promise<ProfileCard[]>;

  // --- follows / saves ---------------------------------------------------------
  follow(followerId: string, followingId: string): Promise<void>;
  unfollow(followerId: string, followingId: string): Promise<void>;
  listFollowing(userId: string): Promise<ProfileCard[]>;
  save(userId: string, targetUserId: string): Promise<void>;
  unsave(userId: string, targetUserId: string): Promise<void>;
  listSaved(userId: string): Promise<ProfileCard[]>;

  // --- conversations / messages --------------------------------------------------
  findConversationBetween(a: string, b: string): Promise<ConversationRecord | null>;
  createConversation(a: string, b: string): Promise<ConversationRecord>;
  getConversation(id: string): Promise<ConversationRecord | null>;
  listConversations(userId: string): Promise<ConversationSummary[]>;
  conversationSummary(id: string, viewerId: string): Promise<ConversationSummary | null>;
  listMessages(conversationId: string, limit: number): Promise<MessageRecord[]>;
  createMessage(input: { conversationId: string; senderId: string; body: string }): Promise<MessageRecord>;
}

/** Badge is derived, never stored: admin flag wins, otherwise the role. */
export function badgeFor(isAdmin: boolean, role: Role): Badge {
  return isAdmin ? 'admin' : role;
}
