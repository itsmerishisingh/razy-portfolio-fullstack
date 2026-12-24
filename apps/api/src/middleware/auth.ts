import type { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { unauthorized } from '../utils/errors';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

function bearerToken(req: Request): string | null {
  const header = req.header('authorization');
  if (!header || !header.toLowerCase().startsWith('bearer ')) return null;
  return header.slice('bearer '.length).trim() || null;
}

/** Require a valid Bearer JWT; sets req.userId from the token subject. */
export function requireAuth(jwtSecret: string): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const token = bearerToken(req);
    if (!token) {
      next(unauthorized('unauthorized', 'Please log in to continue.'));
      return;
    }
    try {
      const payload = jwt.verify(token, jwtSecret) as jwt.JwtPayload;
      if (!payload.sub) throw new Error('missing subject');
      req.userId = payload.sub;
      next();
    } catch {
      next(unauthorized('unauthorized', 'Your session has expired. Please log in again.'));
    }
  };
}

/** Attach req.userId when a valid token is present; never rejects. */
export function optionalAuth(jwtSecret: string): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const token = bearerToken(req);
    if (token) {
      try {
        const payload = jwt.verify(token, jwtSecret) as jwt.JwtPayload;
        if (payload.sub) req.userId = payload.sub;
      } catch {
        // Invalid/expired token on a public route = anonymous viewer.
      }
    }
    next();
  };
}
