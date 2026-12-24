import { describe, expect, it } from 'vitest';
import { forgotOtpEmail, verifyOtpEmail, welcomeEmail } from '../src/email/templates';
import { createEmailTransport } from '../src/email/transport';
import { MemoryRepository } from '../src/repositories/memoryRepository';
import { badgeFor } from '../src/repositories/types';
import { AuthService } from '../src/services/authService';
import { OtpService } from '../src/services/otpService';
import { ApiError } from '../src/utils/errors';
import { fakeEmailTransport, lastCode, testConfig } from './helpers';

function setup(email = fakeEmailTransport()) {
  const repo = new MemoryRepository();
  const config = testConfig();
  const auth = new AuthService(repo, new OtpService(repo), email, config);
  return { repo, auth, email };
}

async function expectApiError(promise: Promise<unknown>, status: number, code: string): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(status);
    expect((error as ApiError).code).toBe(code);
    return error as ApiError;
  }
  throw new Error(`Expected ${status} ${code}, but the call succeeded.`);
}

describe('auth redirect decisions', () => {
  it('create with an existing email -> 409 account_exists redirecting to login', async () => {
    const { auth } = setup();
    await auth.createAccount({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    const error = await expectApiError(
      auth.createAccount({ name: 'Rishi', email: 'RISHI@example.com', password: 'password123' }),
      409,
      'account_exists',
    );
    expect(error.extra.redirect).toBe('login');
  });

  it('login with no account -> 404 account_not_found redirecting to create', async () => {
    const { auth } = setup();
    const error = await expectApiError(
      auth.login({ email: 'nobody@example.com', password: 'password123' }),
      404,
      'account_not_found',
    );
    expect(error.extra.redirect).toBe('create');
  });

  it('forgot with no account -> 404 redirecting to create', async () => {
    const { auth } = setup();
    const error = await expectApiError(auth.forgot('nobody@example.com'), 404, 'account_not_found');
    expect(error.extra.redirect).toBe('create');
  });

  it('wrong password -> 401 invalid_credentials', async () => {
    const { auth } = setup();
    await auth.createAccount({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    await expectApiError(auth.login({ email: 'rishi@example.com', password: 'wrong-password' }), 401, 'invalid_credentials');
  });

  it('unverified login -> 403 email_not_verified and sends a fresh OTP', async () => {
    const { auth, email } = setup();
    await auth.createAccount({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    const sentBefore = email.sent.length;
    // Move past the resend cooldown by backdating the stored OTP.
    const repo = (auth as unknown as { repo: MemoryRepository }).repo;
    for (const otp of repo.otps) otp.createdAt = new Date(Date.now() - 61_000);
    await expectApiError(auth.login({ email: 'rishi@example.com', password: 'password123' }), 403, 'email_not_verified');
    expect(email.sent.length).toBe(sentBefore + 1);
  });

  it('check-email reports existence and verification state', async () => {
    const { auth, email } = setup();
    expect(await auth.checkEmail('rishi@example.com')).toEqual({ exists: false, emailVerified: false });
    await auth.createAccount({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' });
    expect(await auth.checkEmail('rishi@example.com')).toEqual({ exists: true, emailVerified: false });
    await auth.verifyOtp({ email: 'rishi@example.com', code: lastCode(email) });
    expect(await auth.checkEmail('rishi@example.com')).toEqual({ exists: true, emailVerified: true });
  });
});

describe('honest inactive states', () => {
  it('create with no email transport -> 503 email_not_configured and NO account is created', async () => {
    const repo = new MemoryRepository();
    const config = testConfig(); // no RESEND_API_KEY, no SMTP, not dev-console
    const transport = createEmailTransport(config);
    expect(transport.configured).toBe(false);
    const auth = new AuthService(repo, new OtpService(repo), transport, config);
    await expectApiError(
      auth.createAccount({ name: 'Rishi', email: 'rishi@example.com', password: 'password123' }),
      503,
      'email_not_configured',
    );
    expect(await repo.findUserByEmail('rishi@example.com')).toBeNull();
  });
});

describe('badge mapping', () => {
  it('admin flag wins over role', () => {
    expect(badgeFor(true, 'developer')).toBe('admin');
    expect(badgeFor(true, 'client')).toBe('admin');
  });
  it('otherwise the badge is the role', () => {
    expect(badgeFor(false, 'developer')).toBe('developer');
    expect(badgeFor(false, 'client')).toBe('client');
  });
});

describe('email templates', () => {
  it('verify OTP email states the 10-minute expiry and 1-minute resend rules', () => {
    const mail = verifyOtpEmail({ name: 'Rishi Singh', code: '123456', appUrl: 'https://www.razy.dpdns.org' });
    expect(mail.subject).toContain('123456');
    expect(mail.html).toContain('10 minutes');
    expect(mail.html).toContain('1 minute');
    expect(mail.html).toContain('123456');
    expect(mail.text).toContain('expires in 10 minutes');
    expect(mail.text).toContain('after 1 minute');
    expect(mail.text).toContain('only once');
  });

  it('forgot OTP email states the same rules', () => {
    const mail = forgotOtpEmail({ name: 'Rishi', code: '654321', appUrl: 'https://www.razy.dpdns.org' });
    expect(mail.html).toContain('10 minutes');
    expect(mail.text).toContain('expires in 10 minutes');
    expect(mail.text).toContain('after 1 minute');
  });

  it('welcome email has no code and points at the app', () => {
    const mail = welcomeEmail({ name: 'Rishi', appUrl: 'https://www.razy.dpdns.org' });
    expect(mail.subject).toBe('Welcome to RAZY Connect');
    expect(mail.text).toContain('https://www.razy.dpdns.org');
  });
});
