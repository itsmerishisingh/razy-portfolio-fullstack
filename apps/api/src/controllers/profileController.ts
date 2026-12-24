import type { Request, Response } from 'express';
import { sendOk } from '../utils/envelope';
import { must, type ServiceDeps } from './deps';

export function createProfileController(deps: ServiceDeps) {
  return {
    async search(req: Request, res: Response): Promise<void> {
      const query = req.query as { q?: string; role?: 'developer' | 'client' };
      sendOk(
        res,
        await must(deps.profiles).search({ q: query.q ?? '', role: query.role, viewerId: req.userId ?? null }),
      );
    },
    async feed(req: Request, res: Response): Promise<void> {
      const query = req.query as { role?: 'developer' | 'client' };
      sendOk(res, await must(deps.profiles).feed({ role: query.role, viewerId: req.userId ?? null }));
    },
    async getByUsername(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.profiles).getByUsername(req.params.username, req.userId ?? null));
    },
    async follow(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.profiles).follow(req.userId as string, req.params.userId));
    },
    async unfollow(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.profiles).unfollow(req.userId as string, req.params.userId));
    },
    async following(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.profiles).following(req.userId as string));
    },
    async save(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.profiles).save(req.userId as string, req.body.targetUserId));
    },
    async unsave(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.profiles).unsave(req.userId as string, req.params.targetUserId));
    },
    async saved(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.profiles).saved(req.userId as string));
    },
  };
}
