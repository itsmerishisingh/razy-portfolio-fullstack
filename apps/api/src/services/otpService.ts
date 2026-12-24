import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import type { ConnectRepository, OtpPurpose } from '../repositories/types';
import { badRequest, tooManyRequests } from '../utils/errors';

/**
 * OTP rules (single source of truth, mirrored in the email templates):
 *   - 6 digits, stored only as a SHA-256 hash (scoped to user + purpose)
 *   - expires 10 minutes after issue
 *   - one-time: a successful verify marks it used; reuse -> otp_used
 *   - resend cooldown 60 seconds -> otp_cooldown + retryAfterSeconds
 *   - max 5 wrong attempts, then otp_locked
 * Issuing a new code supersedes (invalidates) every earlier unused code
 * for the same user + purpose, so only the newest code can ever verify.
 */
export const OTP_EXPIRY_MS = 10 * 60 * 1000;
export const OTP_COOLDOWN_MS = 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

export function hashOtpCode(userId: string, purpose: OtpPurpose, code: string): string {
  return createHash('sha256').update(`${userId}:${purpose}:${code}`).digest('hex');
}

function hashesMatch(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, 'hex');
  const bufferB = Buffer.from(b, 'hex');
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

export class OtpService {
  constructor(
    private readonly repo: ConnectRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** Issue a fresh code. Throws 429 otp_cooldown inside the 60s window. */
  async issue(userId: string, purpose: OtpPurpose): Promise<string> {
    const now = this.now();
    const latest = await this.repo.latestOtp(userId, purpose);
    if (latest) {
      const elapsedMs = now.getTime() - latest.createdAt.getTime();
      if (elapsedMs < OTP_COOLDOWN_MS) {
        const retryAfterSeconds = Math.ceil((OTP_COOLDOWN_MS - elapsedMs) / 1000);
        throw tooManyRequests(
          'otp_cooldown',
          `Please wait ${retryAfterSeconds} second${retryAfterSeconds === 1 ? '' : 's'} before requesting a new code.`,
          { retryAfterSeconds },
        );
      }
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    await this.repo.invalidateOtps(userId, purpose, now);
    await this.repo.createOtp({
      userId,
      purpose,
      codeHash: hashOtpCode(userId, purpose, code),
      expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
      createdAt: now,
    });
    return code;
  }

  /**
   * Verify a code. Distinct failures: otp_invalid / otp_expired /
   * otp_used / otp_locked. On success the code is consumed (one-time).
   */
  async verify(userId: string, purpose: OtpPurpose, code: string): Promise<void> {
    const now = this.now();
    const latest = await this.repo.latestOtp(userId, purpose);

    if (!latest) {
      throw badRequest('otp_invalid', 'That code is not valid. Request a new code and try again.');
    }
    if (latest.usedAt) {
      throw badRequest('otp_used', 'That code has already been used. Request a new code.');
    }
    if (now.getTime() > latest.expiresAt.getTime()) {
      throw badRequest('otp_expired', 'That code has expired. Request a new code.');
    }
    if (latest.attempts >= OTP_MAX_ATTEMPTS) {
      throw badRequest('otp_locked', 'Too many wrong attempts. Request a new code.');
    }

    const candidateHash = hashOtpCode(userId, purpose, code);
    if (!hashesMatch(candidateHash, latest.codeHash)) {
      const attempts = await this.repo.incrementOtpAttempts(latest.id);
      if (attempts >= OTP_MAX_ATTEMPTS) {
        throw badRequest('otp_locked', 'Too many wrong attempts. Request a new code.');
      }
      throw badRequest('otp_invalid', 'That code is not correct. Check it and try again.');
    }

    await this.repo.markOtpUsed(latest.id, now);
  }
}
