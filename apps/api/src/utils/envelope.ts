import type { Response } from 'express';

/** Success envelope: { ok: true, data, error: null } */
export function sendOk<T>(res: Response, data: T, status = 200): void {
  res.status(status).json({ ok: true, data, error: null });
}

/** Error envelope: { ok: false, data: null, error: { code, message, ...extra } } */
export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  extra: Record<string, unknown> = {},
): void {
  res.status(status).json({ ok: false, data: null, error: { code, message, ...extra } });
}
