import { describe, expect, it } from 'vitest';
import { MemoryRepository } from '../src/repositories/memoryRepository';
import { OtpService } from '../src/services/otpService';
import { ApiError } from '../src/utils/errors';

async function setup() {
  const repo = new MemoryRepository();
  const user = await repo.createUser({ name: 'Rishi', email: 'rishi@example.com', passwordHash: 'x' });
  let now = new Date('2026-12-24T12:00:00Z');
  const otp = new OtpService(repo, () => now);
  return {
    repo,
    user,
    otp,
    advance(ms: number) {
      now = new Date(now.getTime() + ms);
    },
  };
}

async function expectOtpError(promise: Promise<unknown>, code: string): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe(code);
    return error as ApiError;
  }
  throw new Error(`Expected OTP error ${code}, but the call succeeded.`);
}

describe('OtpService', () => {
  it('issues a 6-digit code and verifies it', async () => {
    const { otp, user } = await setup();
    const code = await otp.issue(user.id, 'verify');
    expect(code).toMatch(/^\d{6}$/);
    await expect(otp.verify(user.id, 'verify', code)).resolves.toBeUndefined();
  });

  it('stores only a hash, never the plain code', async () => {
    const { otp, repo, user } = await setup();
    const code = await otp.issue(user.id, 'verify');
    const stored = await repo.latestOtp(user.id, 'verify');
    expect(stored?.codeHash).not.toBe(code);
    expect(stored?.codeHash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('is one-time: reuse fails with otp_used', async () => {
    const { otp, user } = await setup();
    const code = await otp.issue(user.id, 'verify');
    await otp.verify(user.id, 'verify', code);
    await expectOtpError(otp.verify(user.id, 'verify', code), 'otp_used');
  });

  it('expires after 10 minutes with otp_expired', async () => {
    const { otp, user, advance } = await setup();
    const code = await otp.issue(user.id, 'reset');
    advance(10 * 60 * 1000 + 1000);
    await expectOtpError(otp.verify(user.id, 'reset', code), 'otp_expired');
  });

  it('still verifies just inside the 10-minute window', async () => {
    const { otp, user, advance } = await setup();
    const code = await otp.issue(user.id, 'reset');
    advance(9 * 60 * 1000 + 59 * 1000);
    await expect(otp.verify(user.id, 'reset', code)).resolves.toBeUndefined();
  });

  it('enforces the 60-second resend cooldown with retryAfterSeconds', async () => {
    const { otp, user, advance } = await setup();
    await otp.issue(user.id, 'verify');
    advance(15_000);
    const error = await expectOtpError(otp.issue(user.id, 'verify'), 'otp_cooldown');
    expect(error.status).toBe(429);
    expect(error.extra.retryAfterSeconds).toBe(45);
    advance(46_000);
    await expect(otp.issue(user.id, 'verify')).resolves.toMatch(/^\d{6}$/);
  });

  it('locks after 5 wrong attempts with otp_locked', async () => {
    const { otp, user } = await setup();
    const code = await otp.issue(user.id, 'verify');
    const wrong = code === '000000' ? '111111' : '000000';
    for (let attempt = 0; attempt < 4; attempt += 1) {
      await expectOtpError(otp.verify(user.id, 'verify', wrong), 'otp_invalid');
    }
    await expectOtpError(otp.verify(user.id, 'verify', wrong), 'otp_locked');
    // Even the correct code is refused once locked.
    await expectOtpError(otp.verify(user.id, 'verify', code), 'otp_locked');
  });

  it('a fresh code supersedes the previous one', async () => {
    const { otp, user, advance } = await setup();
    const first = await otp.issue(user.id, 'verify');
    advance(61_000);
    const second = await otp.issue(user.id, 'verify');
    if (first !== second) {
      await expectOtpError(otp.verify(user.id, 'verify', first), 'otp_invalid');
    }
    await expect(otp.verify(user.id, 'verify', second)).resolves.toBeUndefined();
  });

  it('verify and reset codes are independent', async () => {
    const { otp, user } = await setup();
    const verifyCode = await otp.issue(user.id, 'verify');
    const resetCode = await otp.issue(user.id, 'reset');
    await expect(otp.verify(user.id, 'reset', resetCode)).resolves.toBeUndefined();
    await expect(otp.verify(user.id, 'verify', verifyCode)).resolves.toBeUndefined();
  });
});
