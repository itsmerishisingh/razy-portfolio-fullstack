import { z } from 'zod';

/**
 * Username rules: 3–24 characters, letters / numbers / dot / underscore,
 * must start with a letter or number. A trailing dot is allowed
 * (e.g. "rishi." is a valid suggestion). Stored lowercase; uniqueness is
 * case-insensitive (citext column).
 */
export const USERNAME_REGEX = /^[A-Za-z0-9][A-Za-z0-9._]{2,23}$/;

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username);
}

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address.')
  .max(254);

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(128, 'Password must be at most 128 characters.');

const otpCode = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code.');

export const checkEmailSchema = z.object({ email });

export const createAccountSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(80),
  email,
  password,
});

export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });

export const verifyOtpSchema = z.object({ email, code: otpCode });

export const resendOtpSchema = z.object({
  email,
  purpose: z.enum(['verify', 'reset']),
});

export const forgotSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  email,
  code: otpCode,
  newPassword: password,
});

export const onboardingSchema = z.object({
  // Kept as a free string here so the service can reject "admin" with a
  // dedicated 400 (admin is never self-assignable; it is a DB flag).
  role: z.string().trim().min(1),
  username: z
    .string()
    .trim()
    .regex(USERNAME_REGEX, 'Username must be 3–24 characters: letters, numbers, dot or underscore.'),
  displayName: z.string().trim().min(1, 'Display name is required.').max(80),
  bio: z.string().trim().max(280).optional(),
});

export const usernameAvailableQuerySchema = z.object({
  u: z.string().trim().min(1, 'Query parameter "u" is required.').max(64),
});

const roleQuery = z.enum(['developer', 'client']).optional();

export const searchQuerySchema = z.object({
  q: z.string().trim().max(80).optional().default(''),
  role: roleQuery,
});

export const feedQuerySchema = z.object({ role: roleQuery });

export const userIdParamSchema = z.object({
  userId: z.string().uuid('Invalid user id.'),
});

export const targetUserIdParamSchema = z.object({
  targetUserId: z.string().uuid('Invalid user id.'),
});

export const saveSchema = z.object({
  targetUserId: z.string().uuid('Invalid user id.'),
});

export const createConversationSchema = z.object({
  userId: z.string().uuid('Invalid user id.'),
});

export const conversationIdParamSchema = z.object({
  id: z.string().uuid('Invalid conversation id.'),
});

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1, 'Message cannot be empty.').max(2000),
});

export const usernameParamSchema = z.object({
  username: z.string().trim().min(1).max(64),
});
