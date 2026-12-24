/**
 * ApiError — every expected failure in the API is thrown as one of these.
 * The error middleware turns it into the standard envelope:
 *   { ok: false, data: null, error: { code, message, ...extra } }
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly extra: Record<string, unknown>;

  constructor(status: number, code: string, message: string, extra: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export const badRequest = (code: string, message: string, extra?: Record<string, unknown>) =>
  new ApiError(400, code, message, extra);
export const unauthorized = (code = 'unauthorized', message = 'Authentication required.') =>
  new ApiError(401, code, message);
export const forbidden = (code = 'forbidden', message = 'You do not have access to this resource.') =>
  new ApiError(403, code, message);
export const notFound = (code = 'not_found', message = 'Not found.', extra?: Record<string, unknown>) =>
  new ApiError(404, code, message, extra);
export const conflict = (code: string, message: string, extra?: Record<string, unknown>) =>
  new ApiError(409, code, message, extra);
export const tooManyRequests = (code: string, message: string, extra?: Record<string, unknown>) =>
  new ApiError(429, code, message, extra);
export const serviceUnavailable = (code: string, message: string, extra?: Record<string, unknown>) =>
  new ApiError(503, code, message, extra);

export const dbNotConfigured = () =>
  serviceUnavailable(
    'db_not_configured',
    'The database is not configured yet (DATABASE_URL is unset). RAZY Connect is inactive until it is set.',
  );

export const emailNotConfigured = () =>
  serviceUnavailable(
    'email_not_configured',
    'Email sending is not configured yet (set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS). No account was created.',
  );
