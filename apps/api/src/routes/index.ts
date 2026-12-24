import { Router } from 'express';
import type { AppConfig } from '../config';
import { createAuthController } from '../controllers/authController';
import { createConversationController } from '../controllers/conversationController';
import type { ServiceDeps } from '../controllers/deps';
import { createProfileController } from '../controllers/profileController';
import { optionalAuth, requireAuth } from '../middleware/auth';
import { asyncHandler, requireDb } from '../middleware/errors';
import type { RateLimiters } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import {
  checkEmailSchema,
  conversationIdParamSchema,
  createAccountSchema,
  createConversationSchema,
  feedQuerySchema,
  forgotSchema,
  loginSchema,
  onboardingSchema,
  resendOtpSchema,
  resetPasswordSchema,
  saveSchema,
  searchQuerySchema,
  sendMessageSchema,
  targetUserIdParamSchema,
  userIdParamSchema,
  usernameAvailableQuerySchema,
  usernameParamSchema,
  verifyOtpSchema,
} from '../validation/schemas';

/**
 * All Connect routes, mounted under /api/v1 by app.ts.
 * Order per route: rate limit -> validate (400s even with no DB) ->
 * auth (where required) -> requireDb (honest 503) -> controller.
 */
export function createApiRouter(input: {
  config: AppConfig;
  deps: ServiceDeps;
  dbConfigured: boolean;
  rateLimiters: RateLimiters;
}): Router {
  const { config, deps, dbConfigured, rateLimiters } = input;
  const router = Router();
  const auth = createAuthController(deps);
  const profiles = createProfileController(deps);
  const conversations = createConversationController(deps);
  const db = requireDb(dbConfigured);
  const mustAuth = requireAuth(config.jwtSecret);
  const maybeAuth = optionalAuth(config.jwtSecret);

  // --- auth ------------------------------------------------------------------
  router.post('/auth/check-email', rateLimiters.auth, validate(checkEmailSchema), db, asyncHandler(auth.checkEmail));
  router.post('/auth/create', rateLimiters.auth, validate(createAccountSchema), db, asyncHandler(auth.create));
  router.post('/auth/login', rateLimiters.auth, validate(loginSchema), db, asyncHandler(auth.login));
  router.post('/auth/verify-otp', rateLimiters.otp, validate(verifyOtpSchema), db, asyncHandler(auth.verifyOtp));
  router.post('/auth/resend-otp', rateLimiters.otp, validate(resendOtpSchema), db, asyncHandler(auth.resendOtp));
  router.post('/auth/forgot', rateLimiters.otp, validate(forgotSchema), db, asyncHandler(auth.forgot));
  router.post(
    '/auth/reset-password',
    rateLimiters.otp,
    validate(resetPasswordSchema),
    db,
    asyncHandler(auth.resetPassword),
  );
  router.get('/auth/me', mustAuth, db, asyncHandler(auth.me));
  router.post('/auth/onboarding', mustAuth, validate(onboardingSchema), db, asyncHandler(auth.onboarding));

  // --- users / discovery -------------------------------------------------------
  router.get(
    '/users/username-available',
    validate(usernameAvailableQuerySchema, 'query'),
    db,
    asyncHandler(auth.usernameAvailable),
  );
  router.get('/users/search', maybeAuth, validate(searchQuerySchema, 'query'), db, asyncHandler(profiles.search));
  router.get('/feed', maybeAuth, validate(feedQuerySchema, 'query'), db, asyncHandler(profiles.feed));
  router.get(
    '/users/:username',
    maybeAuth,
    validate(usernameParamSchema, 'params'),
    db,
    asyncHandler(profiles.getByUsername),
  );

  // --- follows / saves -----------------------------------------------------------
  router.post(
    '/follows/:userId',
    mustAuth,
    validate(userIdParamSchema, 'params'),
    db,
    asyncHandler(profiles.follow),
  );
  router.delete(
    '/follows/:userId',
    mustAuth,
    validate(userIdParamSchema, 'params'),
    db,
    asyncHandler(profiles.unfollow),
  );
  router.get('/following', mustAuth, db, asyncHandler(profiles.following));
  router.post('/saves', mustAuth, validate(saveSchema), db, asyncHandler(profiles.save));
  router.delete(
    '/saves/:targetUserId',
    mustAuth,
    validate(targetUserIdParamSchema, 'params'),
    db,
    asyncHandler(profiles.unsave),
  );
  router.get('/saved', mustAuth, db, asyncHandler(profiles.saved));

  // --- conversations / messages -----------------------------------------------------
  router.post('/conversations', mustAuth, validate(createConversationSchema), db, asyncHandler(conversations.start));
  router.get('/conversations', mustAuth, db, asyncHandler(conversations.list));
  router.get(
    '/conversations/:id/messages',
    mustAuth,
    validate(conversationIdParamSchema, 'params'),
    db,
    asyncHandler(conversations.messages),
  );
  router.post(
    '/conversations/:id/messages',
    mustAuth,
    validate(conversationIdParamSchema, 'params'),
    validate(sendMessageSchema),
    db,
    asyncHandler(conversations.send),
  );

  return router;
}
