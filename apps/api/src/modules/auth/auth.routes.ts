import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf, validateAdminOrigin } from '../../middleware/csrf';
import { authLoginLimiter } from '../../middleware/rateLimit';
import { validate } from '../../middleware/validate';
import {
  forgotPasswordController,
  listSessionsController,
  loginController,
  logoutController,
  meController,
  resetPasswordController,
  revokeSessionController,
} from './auth.controller';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  sessionIdParamSchema,
} from './auth.validator';

export function createAuthRouter(): Router {
  const router = Router();

  router.post('/login', authLoginLimiter, validateAdminOrigin, validate({ body: loginSchema }), loginController);
  router.post(
    '/forgot-password',
    authLoginLimiter,
    validateAdminOrigin,
    validate({ body: forgotPasswordSchema }),
    forgotPasswordController
  );
  router.post(
    '/reset-password',
    authLoginLimiter,
    validateAdminOrigin,
    validate({ body: resetPasswordSchema }),
    resetPasswordController
  );

  router.get('/me', requireAuth, meController);
  router.post('/logout', requireAuth, requireCsrf, logoutController);
  router.get('/sessions', requireAuth, listSessionsController);
  router.delete(
    '/sessions/:id',
    requireAuth,
    requireCsrf,
    validate({ params: sessionIdParamSchema }),
    revokeSessionController
  );

  return router;
}
