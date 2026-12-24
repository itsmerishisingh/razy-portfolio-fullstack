import type { Request, Response } from 'express';
import { sendOk } from '../utils/envelope';
import { must, type ServiceDeps } from './deps';

export function createAuthController(deps: ServiceDeps) {
  return {
    async checkEmail(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).checkEmail(req.body.email));
    },
    async create(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).createAccount(req.body), 201);
    },
    async login(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).login(req.body));
    },
    async verifyOtp(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).verifyOtp(req.body));
    },
    async resendOtp(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).resendOtp(req.body));
    },
    async forgot(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).forgot(req.body.email));
    },
    async resetPassword(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).resetPassword(req.body));
    },
    async me(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).me(req.userId as string));
    },
    async onboarding(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).onboarding(req.userId as string, req.body), 201);
    },
    async usernameAvailable(req: Request, res: Response): Promise<void> {
      sendOk(res, await must(deps.auth).usernameAvailable(req.query.u as string));
    },
  };
}
