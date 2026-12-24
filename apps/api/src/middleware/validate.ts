import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodSchema } from 'zod';
import { badRequest } from '../utils/errors';

type Source = 'body' | 'query' | 'params';

/**
 * Zod validation middleware. Runs before the DB-configured check so input
 * errors are reported as 400 validation_error even when the database is
 * not configured yet.
 */
export function validate(schema: ZodSchema, source: Source = 'body'): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const first = result.error.issues[0];
      const field = first?.path.join('.');
      next(
        badRequest('validation_error', first?.message ?? 'Invalid input.', {
          ...(field ? { field } : {}),
        }),
      );
      return;
    }
    // Replace with the parsed (trimmed / lowercased / defaulted) value.
    (req as unknown as Record<string, unknown>)[source] = result.data;
    next();
  };
}
