import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AppConfig } from '../config';
import type { EmailTransport } from '../email/transport';
import { forgotOtpEmail, verifyOtpEmail, welcomeEmail } from '../email/templates';
import type { ConnectRepository, ProfileCard, UserRecord } from '../repositories/types';
import { ApiError, badRequest, conflict, emailNotConfigured, notFound } from '../utils/errors';
import { OtpService } from './otpService';
import { availableUsernameSuggestions } from './username';
import { isValidUsername } from '../validation/schemas';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  onboardingComplete: boolean;
  profile: ProfileCard | null;
}

const BCRYPT_ROUNDS = 10;

export class AuthService {
  constructor(
    private readonly repo: ConnectRepository,
    private readonly otp: OtpService,
    private readonly email: EmailTransport,
    private readonly config: AppConfig,
    private readonly now: () => Date = () => new Date(),
  ) {}

  private signToken(user: UserRecord): string {
    return jwt.sign({ sub: user.id, email: user.email }, this.config.jwtSecret, {
      expiresIn: this.config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    });
  }

  async toAuthUser(user: UserRecord): Promise<AuthUser> {
    const profile = await this.repo.findProfileByUserId(user.id);
    const card = profile ? await this.repo.getProfileCard(profile.username, user.id) : null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerifiedAt !== null,
      onboardingComplete: profile !== null,
      profile: card,
    };
  }

  private async sendVerifyOtp(user: UserRecord): Promise<void> {
    const code = await this.otp.issue(user.id, 'verify');
    await this.email.send(user.email, verifyOtpEmail({ name: user.name, code, appUrl: this.config.appUrl }));
  }

  private async sendResetOtp(user: UserRecord): Promise<void> {
    const code = await this.otp.issue(user.id, 'reset');
    await this.email.send(user.email, forgotOtpEmail({ name: user.name, code, appUrl: this.config.appUrl }));
  }

  async checkEmail(email: string): Promise<{ exists: boolean; emailVerified: boolean }> {
    const user = await this.repo.findUserByEmail(email);
    return { exists: user !== null, emailVerified: user?.emailVerifiedAt != null };
  }

  async createAccount(input: { name: string; email: string; password: string }) {
    const existing = await this.repo.findUserByEmail(input.email);
    if (existing) {
      throw conflict('account_exists', 'An account with this email already exists. Please log in.', {
        redirect: 'login',
      });
    }
    // No mail transport -> no account. Creating an unverifiable account
    // would strand the user, so fail honestly before writing anything.
    if (!this.email.configured) throw emailNotConfigured();

    const passwordHash = bcrypt.hashSync(input.password, BCRYPT_ROUNDS);
    const user = await this.repo.createUser({ name: input.name, email: input.email, passwordHash });
    try {
      await this.sendVerifyOtp(user);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        502,
        'email_send_failed',
        'Your account was created but the verification email could not be sent. Try logging in to get a fresh code.',
      );
    }
    return { status: 'otp_sent' as const, email: user.email };
  }

  async login(input: { email: string; password: string }) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user) {
      throw notFound('account_not_found', 'No account exists with this email. Please create one.', {
        redirect: 'create',
      });
    }
    if (!bcrypt.compareSync(input.password, user.passwordHash)) {
      throw new ApiError(401, 'invalid_credentials', 'Incorrect email or password.');
    }
    if (!user.emailVerifiedAt) {
      // Send a fresh OTP so the verify screen has a live code. Cooldown or
      // missing mail transport must not mask the real state (unverified),
      // so those failures are folded into the 403 response.
      let retryAfterSeconds: number | undefined;
      if (this.email.configured) {
        try {
          await this.sendVerifyOtp(user);
        } catch (error) {
          if (error instanceof ApiError && error.code === 'otp_cooldown') {
            retryAfterSeconds = error.extra.retryAfterSeconds as number;
          }
        }
      }
      throw new ApiError(403, 'email_not_verified', 'Please verify your email. We sent a 6-digit code to your inbox.', {
        email: user.email,
        ...(retryAfterSeconds ? { retryAfterSeconds } : {}),
      });
    }
    return { token: this.signToken(user), user: await this.toAuthUser(user) };
  }

  async verifyOtp(input: { email: string; code: string }) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user) {
      throw notFound('account_not_found', 'No account exists with this email. Please create one.', {
        redirect: 'create',
      });
    }
    await this.otp.verify(user.id, 'verify', input.code);
    const alreadyVerified = user.emailVerifiedAt !== null;
    if (!alreadyVerified) {
      await this.repo.setEmailVerified(user.id, this.now());
      user.emailVerifiedAt = this.now();
      if (this.email.configured) {
        // Welcome mail is best-effort: never fail a successful verify.
        try {
          await this.email.send(user.email, welcomeEmail({ name: user.name, appUrl: this.config.appUrl }));
        } catch {
          // Intentionally swallowed — verification already succeeded.
        }
      }
    }
    return { token: this.signToken(user), user: await this.toAuthUser(user) };
  }

  async resendOtp(input: { email: string; purpose: 'verify' | 'reset' }) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user) {
      throw notFound('account_not_found', 'No account exists with this email. Please create one.', {
        redirect: 'create',
      });
    }
    if (input.purpose === 'verify' && user.emailVerifiedAt) {
      throw badRequest('already_verified', 'This email is already verified. Please log in.');
    }
    if (!this.email.configured) throw emailNotConfigured();
    if (input.purpose === 'verify') await this.sendVerifyOtp(user);
    else await this.sendResetOtp(user);
    return { status: 'otp_sent' as const };
  }

  async forgot(email: string) {
    const user = await this.repo.findUserByEmail(email);
    if (!user) {
      throw notFound('account_not_found', 'No account exists with this email. Please create one.', {
        redirect: 'create',
      });
    }
    if (!this.email.configured) throw emailNotConfigured();
    await this.sendResetOtp(user);
    return { status: 'otp_sent' as const, email: user.email };
  }

  async resetPassword(input: { email: string; code: string; newPassword: string }) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user) {
      throw notFound('account_not_found', 'No account exists with this email. Please create one.', {
        redirect: 'create',
      });
    }
    await this.otp.verify(user.id, 'reset', input.code);
    await this.repo.updatePassword(user.id, bcrypt.hashSync(input.newPassword, BCRYPT_ROUNDS));
    return { status: 'password_reset' as const };
  }

  async me(userId: string): Promise<{ user: AuthUser }> {
    const user = await this.repo.findUserById(userId);
    if (!user) throw new ApiError(401, 'unauthorized', 'Your session is no longer valid. Please log in again.');
    return { user: await this.toAuthUser(user) };
  }

  async onboarding(
    userId: string,
    input: { role: string; username: string; displayName: string; bio?: string },
  ): Promise<{ profile: ProfileCard }> {
    if (input.role === 'admin') {
      throw badRequest('role_not_allowed', 'Admin is not a role you can choose. Pick developer or client.');
    }
    if (input.role !== 'developer' && input.role !== 'client') {
      throw badRequest('validation_error', 'Role must be "developer" or "client".');
    }
    const existingProfile = await this.repo.findProfileByUserId(userId);
    if (existingProfile) {
      throw conflict('profile_exists', 'Your profile is already set up.');
    }
    const username = input.username.toLowerCase();
    if (await this.repo.usernameExists(username)) {
      const suggestions = await availableUsernameSuggestions(username, (candidate) =>
        this.repo.usernameExists(candidate),
      );
      throw conflict('username_taken', 'That username is already taken.', { suggestions });
    }
    await this.repo.createProfile({
      userId,
      username,
      displayName: input.displayName,
      role: input.role,
      bio: input.bio?.trim() ? input.bio.trim() : null,
    });
    const card = await this.repo.getProfileCard(username, userId);
    // The profile was just created, so the card must exist.
    return { profile: card as ProfileCard };
  }

  async usernameAvailable(rawUsername: string) {
    const username = rawUsername.trim().toLowerCase();
    if (!isValidUsername(username)) {
      return { username, available: false, suggestions: [] as string[] };
    }
    const taken = await this.repo.usernameExists(username);
    if (!taken) return { username, available: true, suggestions: [] as string[] };
    const suggestions = await availableUsernameSuggestions(username, (candidate) =>
      this.repo.usernameExists(candidate),
    );
    return { username, available: false, suggestions };
  }
}
