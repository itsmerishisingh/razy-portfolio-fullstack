import type { ConnectRepository, Role } from '../repositories/types';
import { badRequest, notFound } from '../utils/errors';

const LIST_LIMIT = 50;

export class ProfileService {
  constructor(private readonly repo: ConnectRepository) {}

  async search(input: { q: string; role?: Role; viewerId: string | null }) {
    const users = await this.repo.searchProfiles({
      q: input.q,
      role: input.role ?? null,
      viewerId: input.viewerId,
      limit: LIST_LIMIT,
    });
    return { users };
  }

  async feed(input: { role?: Role; viewerId: string | null }) {
    const users = await this.repo.feedProfiles({
      role: input.role ?? null,
      viewerId: input.viewerId,
      limit: LIST_LIMIT,
    });
    return { users };
  }

  async getByUsername(username: string, viewerId: string | null) {
    const profile = await this.repo.getProfileCard(username, viewerId);
    if (!profile) throw notFound('user_not_found', 'No profile exists with that username.');
    return { profile };
  }

  private async requireTargetUser(targetUserId: string): Promise<void> {
    const target = await this.repo.findUserById(targetUserId);
    if (!target) throw notFound('user_not_found', 'That user does not exist.');
  }

  async follow(viewerId: string, targetUserId: string) {
    if (viewerId === targetUserId) throw badRequest('self_follow', 'You cannot follow yourself.');
    await this.requireTargetUser(targetUserId);
    await this.repo.follow(viewerId, targetUserId);
    return { status: 'following' as const, userId: targetUserId };
  }

  async unfollow(viewerId: string, targetUserId: string) {
    if (viewerId === targetUserId) throw badRequest('self_follow', 'You cannot unfollow yourself.');
    await this.repo.unfollow(viewerId, targetUserId);
    return { status: 'unfollowed' as const, userId: targetUserId };
  }

  async following(viewerId: string) {
    return { users: await this.repo.listFollowing(viewerId) };
  }

  async save(viewerId: string, targetUserId: string) {
    if (viewerId === targetUserId) throw badRequest('self_save', 'You cannot save your own profile.');
    await this.requireTargetUser(targetUserId);
    await this.repo.save(viewerId, targetUserId);
    return { status: 'saved' as const, userId: targetUserId };
  }

  async unsave(viewerId: string, targetUserId: string) {
    if (viewerId === targetUserId) throw badRequest('self_save', 'You cannot unsave your own profile.');
    await this.repo.unsave(viewerId, targetUserId);
    return { status: 'unsaved' as const, userId: targetUserId };
  }

  async saved(viewerId: string) {
    return { users: await this.repo.listSaved(viewerId) };
  }
}
