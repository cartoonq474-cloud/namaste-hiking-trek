import type { NextFunction, Request, Response } from 'express';
import type { PermissionCode } from '../config/rbac-definitions';
import { ForbiddenError, UnauthorizedError } from '../utils/httpError';

export function requirePermission(...required: PermissionCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new UnauthorizedError('Authentication required', 'AUTH_REQUIRED'));
      return;
    }

    if (req.auth.user.roles.includes('super_admin')) {
      next();
      return;
    }

    const missing = required.filter((code) => !req.auth!.user.permissions.has(code));
    if (missing.length > 0) {
      next(
        new ForbiddenError(
          `Insufficient permissions (missing: ${missing.join(', ')})`,
          'INSUFFICIENT_PERMISSIONS'
        )
      );
      return;
    }

    next();
  };
}

export function requireAnyPermission(...candidates: PermissionCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new UnauthorizedError('Authentication required', 'AUTH_REQUIRED'));
      return;
    }

    if (req.auth.user.roles.includes('super_admin')) {
      next();
      return;
    }

    const hasAny = candidates.some((code) => req.auth!.user.permissions.has(code));
    if (!hasAny) {
      next(new ForbiddenError('Insufficient permissions', 'INSUFFICIENT_PERMISSIONS'));
      return;
    }

    next();
  };
}
