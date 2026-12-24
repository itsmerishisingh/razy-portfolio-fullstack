import type { Request, Response } from 'express';
import { sendOk } from '../utils/envelope';
import { must, type ServiceDeps } from './deps';

export function createConversationController(deps: ServiceDeps) {
  return {
    async start(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.conversations).start(req.userId as string, req.body.userId));
    },
    async list(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.conversations).list(req.userId as string));
    },
    async messages(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.conversations).messages(req.userId as string, req.params.id));
    },
    async send(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.conversations).send(req.userId as string, req.params.id, req.body.body), 201);
    },
  };
}
