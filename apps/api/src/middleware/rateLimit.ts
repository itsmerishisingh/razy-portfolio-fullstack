import rateLimit from 'express-rate-limit';
import type { RequestHandler } from 'express';
import { sendError } from '../utils/envelope';

/**
 * Rate limits for auth/OTP endpoints (per IP). Disabled under NODE_ENV=test
 * so the integration suite can exercise many flows from one address.
 */
function limiter(max: number, windowMs: number, enabled: boolean): RequestHandler {
  if (!enabled) return (_req, _res, next) => next();
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      sendError(res, 429, 'rate_limited', 'Too many requests. Please wait a little and try again.');
    },
  });
}

export interface RateLimiters {
  /** General auth endpoints: 60 requests / 15 minutes / IP. */
  auth: RequestHandler;
  /** OTP + password endpoints: 20 requests / 15 minutes / IP. */
  otp: RequestHandler;
}

export function createRateLimiters(nodeEnv: string): RateLimiters {
  const enabled = nodeEnv !== 'test';
  return {
    auth: limiter(60, 15 * 60 * 1000, enabled),
    otp: limiter(20, 15 * 60 * 1000, enabled),
  };
}
