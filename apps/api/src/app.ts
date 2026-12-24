import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import helmet from 'helmet';
import type { AppConfig } from './config';
import type { ServiceDeps } from './controllers/deps';
import { createEmailTransport, type EmailTransport } from './email/transport';
import { errorHandler, notFoundHandler } from './middleware/errors';
import { createRateLimiters } from './middleware/rateLimit';
import type { ConnectRepository } from './repositories/types';
import { createApiRouter } from './routes';
import { AuthService } from './services/authService';
import { ConversationService } from './services/conversationService';
import { OtpService } from './services/otpService';
import { ProfileService } from './services/profileService';
import { sendOk } from './utils/envelope';

export interface CreateAppInput {
  config: AppConfig;
  /** Null = DATABASE_URL unset: honest-inactive mode (503 db_not_configured). */
  repo: ConnectRepository | null;
  /** Injectable for tests; defaults to the env-driven transport. */
  email?: EmailTransport;
  /** Injectable clock for OTP tests. */
  now?: () => Date;
}

export function createApp(input: CreateAppInput): Express {
  const { config, repo } = input;
  const email = input.email ?? createEmailTransport(config);
  const now = input.now ?? (() => new Date());

  const deps: ServiceDeps = repo
    ? {
        auth: new AuthService(repo, new OtpService(repo, now), email, config, now),
        profiles: new ProfileService(repo),
        conversations: new ConversationService(repo),
      }
    : { auth: null, profiles: null, conversations: null };

  const app = express();
  app.disable('x-powered-by');
  // Render/Railway sit behind one proxy hop; needed for correct client IPs
  // in rate limiting.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Non-browser clients (curl, Android app) send no Origin.
        if (!origin || config.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS.'));
      },
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  const health = (_req: Request, res: Response): void => {
    sendOk(res, {
      status: 'ok',
      service: 'razy-connect-api',
      dbConfigured: repo !== null,
      emailConfigured: email.configured,
    });
  };
  // Render health checks hit /health; the frontend contract uses /api/v1.
  app.get('/health', health);
  app.get('/api/v1/health', health);

  app.use(
    '/api/v1',
    createApiRouter({
      config,
      deps,
      dbConfigured: repo !== null,
      rateLimiters: createRateLimiters(config.nodeEnv),
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
