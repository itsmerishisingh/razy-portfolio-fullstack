import type { Pool, QueryResultRow } from 'pg';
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
 * Postgres implementation (Supabase). Every query is parameterized — user
 * input is only ever passed as $n bind parameters, never interpolated.
 * The connection is the backend service connection; RLS is enabled on all
 * Connect tables with no public policies (see the migration).
 */

interface UserRow extends QueryResultRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  email_verified_at: Date | null;
  is_admin: boolean;
  created_at: Date;
  updated_at: Date;
}

interface ProfileRow extends QueryResultRow {
  user_id: string;
  username: string;
  display_name: string;
  role: Role;
  bio: string | null;
  avatar_url: string | null;
  created_at: Date;
  updated_at: Date;
}

interface CardRow extends QueryResultRow {
  user_id: string;
  username: string;
  display_name: string;
  role: Role;
  is_admin: boolean;
  bio: string | null;
  avatar_url: string | null;
  followers_count: string;
  following_count: string;
  is_following: boolean | null;
  is_saved: boolean | null;
}

interface OtpRow extends QueryResultRow {
  id: string;
  user_id: string;
  purpose: OtpPurpose;
  code_hash: string;
  expires_at: Date;
  used_at: Date | null;
  attempts: number;
  created_at: Date;
}

interface MessageRow extends QueryResultRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: Date;
}

const toUser = (row: UserRow): UserRecord => ({
  id: row.id,
  name: row.name,
  email: row.email,
  passwordHash: row.password_hash,
  emailVerifiedAt: row.email_verified_at,
  isAdmin: row.is_admin,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const toProfile = (row: ProfileRow): ProfileRecord => ({
  userId: row.user_id,
  username: row.username,
  displayName: row.display_name,
  role: row.role,
  bio: row.bio,
  avatarUrl: row.avatar_url,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const toCard = (row: CardRow, viewerId: string | null): ProfileCard => {
  const card: ProfileCard = {
    userId: row.user_id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    badge: badgeFor(row.is_admin, row.role),
    bio: row.bio,
    avatarUrl: row.avatar_url,
    followersCount: Number(row.followers_count),
    followingCount: Number(row.following_count),
  };
  if (viewerId) {
    card.isFollowing = row.is_following ?? false;
    card.isSaved = row.is_saved ?? false;
  }
  return card;
};

const toOtp = (row: OtpRow): OtpRecord => ({
  id: row.id,
  userId: row.user_id,
  purpose: row.purpose,
  codeHash: row.code_hash,
  expiresAt: row.expires_at,
  usedAt: row.used_at,
  attempts: row.attempts,
  createdAt: row.created_at,
});

const toMessage = (row: MessageRow): MessageRecord => ({
  id: row.id,
  conversationId: row.conversation_id,
  senderId: row.sender_id,
  body: row.body,
  createdAt: row.created_at,
});

/**
 * Profile-card SELECT. $1 is always the viewer id (nullable). Callers append
 * their own WHERE/ORDER/LIMIT with parameters starting at $2.
 */
const CARD_SELECT = `
  select
    p.user_id, p.username, p.display_name, p.role, p.bio, p.avatar_url,
    u.is_admin,
    (select count(*) from public.follows f where f.following_id = p.user_id) as followers_count,
    (select count(*) from public.follows f where f.follower_id = p.user_id) as following_count,
    ($1::uuid is not null and exists (
      select 1 from public.follows f where f.follower_id = $1::uuid and f.following_id = p.user_id
    )) as is_following,
    ($1::uuid is not null and exists (
      select 1 from public.saves s where s.user_id = $1::uuid and s.target_user_id = p.user_id
    )) as is_saved
  from public.app_profiles p
  join public.app_users u on u.id = p.user_id
`;

export class PgRepository implements ConnectRepository {
  constructor(private readonly pool: Pool) {}

  // --- users ---------------------------------------------------------------
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const { rows } = await this.pool.query<UserRow>(
      'select * from public.app_users where email = $1::citext limit 1',
      [email],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const { rows } = await this.pool.query<UserRow>('select * from public.app_users where id = $1 limit 1', [id]);
    return rows[0] ? toUser(rows[0]) : null;
  }

  async createUser(input: { name: string; email: string; passwordHash: string }): Promise<UserRecord> {
    const { rows } = await this.pool.query<UserRow>(
      `insert into public.app_users (name, email, password_hash)
       values ($1, $2::citext, $3)
       returning *`,
      [input.name, input.email.toLowerCase(), input.passwordHash],
    );
    return toUser(rows[0]);
  }

  async setEmailVerified(userId: string, at: Date): Promise<void> {
    await this.pool.query('update public.app_users set email_verified_at = $2 where id = $1', [userId, at]);
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.pool.query('update public.app_users set password_hash = $2 where id = $1', [userId, passwordHash]);
  }

  // --- OTP -----------------------------------------------------------------
  async createOtp(input: {
    userId: string;
    purpose: OtpPurpose;
    codeHash: string;
    expiresAt: Date;
    createdAt: Date;
  }): Promise<OtpRecord> {
    const { rows } = await this.pool.query<OtpRow>(
      `insert into public.otp_codes (user_id, purpose, code_hash, expires_at, created_at)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [input.userId, input.purpose, input.codeHash, input.expiresAt, input.createdAt],
    );
    return toOtp(rows[0]);
  }

  async latestOtp(userId: string, purpose: OtpPurpose): Promise<OtpRecord | null> {
    const { rows } = await this.pool.query<OtpRow>(
      `select * from public.otp_codes
       where user_id = $1 and purpose = $2
       order by created_at desc
       limit 1`,
      [userId, purpose],
    );
    return rows[0] ? toOtp(rows[0]) : null;
  }

  async incrementOtpAttempts(otpId: string): Promise<number> {
    const { rows } = await this.pool.query<{ attempts: number }>(
      'update public.otp_codes set attempts = attempts + 1 where id = $1 returning attempts',
      [otpId],
    );
    return rows[0]?.attempts ?? 0;
  }

  async markOtpUsed(otpId: string, at: Date): Promise<void> {
    await this.pool.query('update public.otp_codes set used_at = $2 where id = $1 and used_at is null', [otpId, at]);
  }

  async invalidateOtps(userId: string, purpose: OtpPurpose, at: Date): Promise<void> {
    await this.pool.query(
      'update public.otp_codes set used_at = $3 where user_id = $1 and purpose = $2 and used_at is null',
      [userId, purpose, at],
    );
  }

  // --- profiles --------------------------------------------------------------
  async findProfileByUserId(userId: string): Promise<ProfileRecord | null> {
    const { rows } = await this.pool.query<ProfileRow>(
      'select * from public.app_profiles where user_id = $1 limit 1',
      [userId],
    );
    return rows[0] ? toProfile(rows[0]) : null;
  }

  async findProfileByUsername(username: string): Promise<ProfileRecord | null> {
    const { rows } = await this.pool.query<ProfileRow>(
      'select * from public.app_profiles where username = $1::citext limit 1',
      [username],
    );
    return rows[0] ? toProfile(rows[0]) : null;
  }

  async usernameExists(username: string): Promise<boolean> {
    const { rows } = await this.pool.query<{ exists: boolean }>(
      'select exists (select 1 from public.app_profiles where username = $1::citext) as exists',
      [username],
    );
    return rows[0]?.exists ?? false;
  }

  async createProfile(input: {
    userId: string;
    username: string;
    displayName: string;
    role: Role;
    bio: string | null;
  }): Promise<ProfileRecord> {
    const { rows } = await this.pool.query<ProfileRow>(
      `insert into public.app_profiles (user_id, username, display_name, role, bio)
       values ($1, $2::citext, $3, $4, $5)
       returning *`,
      [input.userId, input.username.toLowerCase(), input.displayName, input.role, input.bio],
    );
    return toProfile(rows[0]);
  }

  async getProfileCard(username: string, viewerId: string | null): Promise<ProfileCard | null> {
    const { rows } = await this.pool.query<CardRow>(`${CARD_SELECT} where p.username = $2::citext limit 1`, [
      viewerId,
      username,
    ]);
    return rows[0] ? toCard(rows[0], viewerId) : null;
  }

  async searchProfiles(input: {
    q: string;
    role: Role | null;
    viewerId: string | null;
    limit: number;
  }): Promise<ProfileCard[]> {
    const { rows } = await this.pool.query<CardRow>(
      `${CARD_SELECT}
       where ($2::text is null or p.role = $2)
         and (
           $3::text = ''
           or p.username::text ilike '%' || $3 || '%'
           or p.display_name ilike '%' || $3 || '%'
         )
       order by p.username asc
       limit $4`,
      [input.viewerId, input.role, input.q.trim(), input.limit],
    );
    return rows.map((row) => toCard(row, input.viewerId));
  }

  async feedProfiles(input: { role: Role | null; viewerId: string | null; limit: number }): Promise<ProfileCard[]> {
    const { rows } = await this.pool.query<CardRow>(
      `${CARD_SELECT}
       where ($2::text is null or p.role = $2)
         and ($1::uuid is null or p.user_id <> $1::uuid)
       order by p.created_at desc
       limit $3`,
      [input.viewerId, input.role, input.limit],
    );
    return rows.map((row) => toCard(row, input.viewerId));
  }

  // --- follows / saves ---------------------------------------------------------
  async follow(followerId: string, followingId: string): Promise<void> {
    await this.pool.query(
      `insert into public.follows (follower_id, following_id) values ($1, $2)
       on conflict (follower_id, following_id) do nothing`,
      [followerId, followingId],
    );
  }

  async unfollow(followerId: string, followingId: string): Promise<void> {
    await this.pool.query('delete from public.follows where follower_id = $1 and following_id = $2', [
      followerId,
      followingId,
    ]);
  }

  async listFollowing(userId: string): Promise<ProfileCard[]> {
    const { rows } = await this.pool.query<CardRow>(
      `${CARD_SELECT}
       join public.follows f2 on f2.following_id = p.user_id and f2.follower_id = $1::uuid
       order by f2.created_at desc`,
      [userId],
    );
    return rows.map((row) => toCard(row, userId));
  }

  async save(userId: string, targetUserId: string): Promise<void> {
    await this.pool.query(
      `insert into public.saves (user_id, target_user_id) values ($1, $2)
       on conflict (user_id, target_user_id) do nothing`,
      [userId, targetUserId],
    );
  }

  async unsave(userId: string, targetUserId: string): Promise<void> {
    await this.pool.query('delete from public.saves where user_id = $1 and target_user_id = $2', [
      userId,
      targetUserId,
    ]);
  }

  async listSaved(userId: string): Promise<ProfileCard[]> {
    const { rows } = await this.pool.query<CardRow>(
      `${CARD_SELECT}
       join public.saves s2 on s2.target_user_id = p.user_id and s2.user_id = $1::uuid
       order by s2.created_at desc`,
      [userId],
    );
    return rows.map((row) => toCard(row, userId));
  }

  // --- conversations / messages --------------------------------------------------
  async findConversationBetween(a: string, b: string): Promise<ConversationRecord | null> {
    const { rows } = await this.pool.query<{ id: string; created_at: Date; updated_at: Date }>(
      `select c.id, c.created_at, c.updated_at
       from public.conversations c
       join public.conversation_participants pa on pa.conversation_id = c.id and pa.user_id = $1
       join public.conversation_participants pb on pb.conversation_id = c.id and pb.user_id = $2
       limit 1`,
      [a, b],
    );
    if (!rows[0]) return null;
    return { id: rows[0].id, participantIds: [a, b], createdAt: rows[0].created_at, updatedAt: rows[0].updated_at };
  }

  async createConversation(a: string, b: string): Promise<ConversationRecord> {
    const client = await this.pool.connect();
    try {
      await client.query('begin');
      const { rows } = await client.query<{ id: string; created_at: Date; updated_at: Date }>(
        'insert into public.conversations default values returning id, created_at, updated_at',
      );
      const conversation = rows[0];
      await client.query(
        `insert into public.conversation_participants (conversation_id, user_id)
         values ($1, $2), ($1, $3)`,
        [conversation.id, a, b],
      );
      await client.query('commit');
      return {
        id: conversation.id,
        participantIds: [a, b],
        createdAt: conversation.created_at,
        updatedAt: conversation.updated_at,
      };
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async getConversation(id: string): Promise<ConversationRecord | null> {
    const { rows } = await this.pool.query<{
      id: string;
      created_at: Date;
      updated_at: Date;
      participant_ids: string[];
    }>(
      `select c.id, c.created_at, c.updated_at,
              array_agg(cp.user_id) as participant_ids
       from public.conversations c
       join public.conversation_participants cp on cp.conversation_id = c.id
       where c.id = $1
       group by c.id`,
      [id],
    );
    if (!rows[0]) return null;
    return {
      id: rows[0].id,
      participantIds: rows[0].participant_ids,
      createdAt: rows[0].created_at,
      updatedAt: rows[0].updated_at,
    };
  }

  async conversationSummary(id: string, viewerId: string): Promise<ConversationSummary | null> {
    const conversation = await this.getConversation(id);
    if (!conversation) return null;
    const otherId = conversation.participantIds.find((participant) => participant !== viewerId);
    if (!otherId) return null;

    const { rows: cardRows } = await this.pool.query<CardRow>(`${CARD_SELECT} where p.user_id = $2 limit 1`, [
      viewerId,
      otherId,
    ]);
    if (!cardRows[0]) return null;

    const { rows: messageRows } = await this.pool.query<MessageRow>(
      `select * from public.messages where conversation_id = $1 order by created_at desc limit 1`,
      [id],
    );

    return {
      id: conversation.id,
      otherUser: toCard(cardRows[0], viewerId),
      lastMessage: messageRows[0] ? toMessage(messageRows[0]) : null,
      updatedAt: conversation.updatedAt,
    };
  }

  async listConversations(userId: string): Promise<ConversationSummary[]> {
    const { rows } = await this.pool.query<{ id: string }>(
      `select c.id
       from public.conversations c
       join public.conversation_participants cp on cp.conversation_id = c.id and cp.user_id = $1
       order by c.updated_at desc`,
      [userId],
    );
    const summaries: ConversationSummary[] = [];
    for (const row of rows) {
      const summary = await this.conversationSummary(row.id, userId);
      if (summary) summaries.push(summary);
    }
    return summaries;
  }

  async listMessages(conversationId: string, limit: number): Promise<MessageRecord[]> {
    const { rows } = await this.pool.query<MessageRow>(
      `select * from (
         select * from public.messages where conversation_id = $1
         order by created_at desc limit $2
       ) recent
       order by created_at asc`,
      [conversationId, limit],
    );
    return rows.map(toMessage);
  }

  async createMessage(input: { conversationId: string; senderId: string; body: string }): Promise<MessageRecord> {
    const { rows } = await this.pool.query<MessageRow>(
      `insert into public.messages (conversation_id, sender_id, body)
       values ($1, $2, $3)
       returning *`,
      [input.conversationId, input.senderId, input.body],
    );
    await this.pool.query('update public.conversations set updated_at = now() where id = $1', [input.conversationId]);
    return toMessage(rows[0]);
  }
}
