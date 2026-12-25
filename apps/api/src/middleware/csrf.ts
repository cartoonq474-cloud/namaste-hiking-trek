import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { verifyCsrfToken } from '../utils/crypto';
import { ForbiddenError, UnauthorizedError } from '../utils/httpError';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function validateAdminOrigin(req: Request, _res: Response, next: NextFunction): void {
  const origin = req.header('Origin');
  if (origin && origin.toLowerCase() !== env.ADMIN_ORIGIN.toLowerCase()) {
    next(new ForbiddenError('Origin is not permitted for administrative actions', 'ADMIN_ORIGIN_DENIED'));
    return;
  }
  next();
}

export function requireCsrf(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const origin = req.header('Origin');
  if (origin && origin.toLowerCase() !== env.ADMIN_ORIGIN.toLowerCase()) {
    next(new ForbiddenError('Cross-origin administrative mutation rejected', 'CSRF_ORIGIN_MISMATCH'));
    return;
  }

  if (!req.auth) {
    next(new UnauthorizedError('Authentication required', 'AUTH_REQUIRED'));
    return;
  }

  const providedToken = req.header('X-CSRF-Token');
  const valid = verifyCsrfToken(providedToken, req.auth.session.id, req.auth.session.csrfSecret);
  if (!valid) {
    next(new ForbiddenError('Invalid or missing CSRF token', 'CSRF_INVALID'));
    return;
  }

  next();
}
