import type { AuthService } from '../services/authService';
import type { ConversationService } from '../services/conversationService';
import type { ProfileService } from '../services/profileService';
import { dbNotConfigured } from '../utils/errors';

/**
 * Services are null when DATABASE_URL is unset. Routes run requireDb
 * before controllers, so `must` is a type-level guard that should never
 * fire in practice — if it does, the answer is still an honest 503.
 */
export interface ServiceDeps {
  auth: AuthService | null;
  profiles: ProfileService | null;
  conversations: ConversationService | null;
}

export function must<T>(service: T | null): T {
  if (!service) throw dbNotConfigured();
  return service;
}
