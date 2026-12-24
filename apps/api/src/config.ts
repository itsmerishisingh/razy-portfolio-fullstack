/**
 * Environment configuration for the RAZY Connect API.
 *
 * Honest-inactive rule: missing DATABASE_URL / email keys never crash the
 * server — /health reports dbConfigured / emailConfigured as false and the
 * affected endpoints return 503. The one hard failure is JWT_SECRET in
 * production: signing tokens with a guessable secret would be worse than
 * not starting.
 */

export interface AppConfig {
  nodeEnv: string;
  isProduction: boolean;
  isDevelopment: boolean;
  port: number;
  databaseUrl: string | null;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigins: string[];
  appUrl: string;
  emailFrom: string;
  resendApiKey: string | null;
  smtp: { host: string; port: number; user: string; pass: string } | null;
  /** OTP emails printed to console. Only ever true in development. */
  emailDevConsole: boolean;
}

export const DEFAULT_CORS_ORIGINS = [
  'https://razy-portfolio-fullstack.vercel.app',
  'https://www.razy.dpdns.org',
  'http://localhost:3000',
];

const DEV_JWT_FALLBACK = 'dev-only-insecure-jwt-secret-do-not-use-in-production';

function clean(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = clean(env.NODE_ENV) ?? 'development';
  const isProduction = nodeEnv === 'production';
  const isDevelopment = nodeEnv === 'development';

  let jwtSecret = clean(env.JWT_SECRET);
  if (!jwtSecret) {
    if (isProduction) {
      throw new Error(
        'JWT_SECRET is required in production. Set a long random value (e.g. `openssl rand -hex 32`) and restart.',
      );
    }
    jwtSecret = DEV_JWT_FALLBACK;
    // eslint-disable-next-line no-console
    console.warn(
      '[razy-connect-api] WARNING: JWT_SECRET is not set — using an insecure development fallback. Never run production like this.',
    );
  }

  const smtpHost = clean(env.SMTP_HOST);
  const smtpUser = clean(env.SMTP_USER);
  const smtpPass = clean(env.SMTP_PASS);
  const smtp =
    smtpHost && smtpUser && smtpPass
      ? { host: smtpHost, port: Number(env.SMTP_PORT ?? 587) || 587, user: smtpUser, pass: smtpPass }
      : null;

  const corsOrigins = clean(env.CORS_ORIGINS)
    ? (env.CORS_ORIGINS as string)
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
    : [...DEFAULT_CORS_ORIGINS];

  return {
    nodeEnv,
    isProduction,
    isDevelopment,
    port: Number(env.PORT ?? 4000) || 4000,
    databaseUrl: clean(env.DATABASE_URL),
    jwtSecret,
    jwtExpiresIn: '7d',
    corsOrigins,
    appUrl: clean(env.APP_URL) ?? 'https://www.razy.dpdns.org',
    emailFrom: clean(env.EMAIL_FROM) ?? 'RAZY <hello@razy.dpdns.org>',
    resendApiKey: clean(env.RESEND_API_KEY),
    smtp,
    // Hard gate: console OTPs are a local-dev convenience only.
    emailDevConsole: isDevelopment && env.EMAIL_DEV_CONSOLE === 'true',
  };
}
