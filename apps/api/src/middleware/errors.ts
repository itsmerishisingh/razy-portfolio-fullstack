import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ApiError, dbNotConfigured } from '../utils/errors';
import { sendError } from '../utils/envelope';

/** Wrap an async handler so rejections reach the error middleware. */
export function asyncHandler(
  handler: (req: Request, res: Response) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res).catch(next);
  };
}

/**
 * Honest-inactive gate: when no repository is wired (DATABASE_URL unset),
 * DB endpoints return 503 db_not_configured. Validation and auth run
 * before this, so malformed input still gets its 400/401.
 */
export function requireDb(dbConfigured: boolean): RequestHandler {
  return (_req: Request, _res: Response, next: NextFunction) => {
    if (!dbConfigured) {
      next(dbNotConfigured());
      return;
    }
    next();
  };
}

export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, 404, 'not_found', 'That route does not exist.');
}

// Express identifies error middleware by its 4-argument signature.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof ApiError) {
    sendError(res, error.status, error.code, error.message, error.extra);
    return;
  }
  // Body-parser JSON syntax errors etc.
  if (error instanceof SyntaxError && 'body' in (error as unknown as Record<string, unknown>)) {
    sendError(res, 400, 'validation_error', 'Request body must be valid JSON.');
    return;
  }
  // Never leak internals (SQL, stack traces, secrets) to clients.
  // eslint-disable-next-line no-console
  console.error('[razy-connect-api] unhandled error:', error instanceof Error ? error.message : 'unknown');
  sendError(res, 500, 'internal_error', 'Something went wrong. Please try again.');
}
