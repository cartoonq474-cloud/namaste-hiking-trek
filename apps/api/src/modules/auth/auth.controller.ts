import type { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import { computeCsrfToken, getSessionCookieOptions } from '../../utils/crypto';
import { sendNoContent, sendSuccess } from '../../utils/response';
import {
  listUserSessions,
  loginAdmin,
  logoutSession,
  requestPasswordReset,
  resetPasswordWithToken,
  revokeUserSession,
} from './auth.service';

export async function loginController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await loginAdmin(email, password, {
      ipAddress: req.ip,
      userAgent: req.header('User-Agent'),
      existingSessionToken: req.cookies?.[env.COOKIE_NAME],
    });

    res.cookie(env.COOKIE_NAME, result.rawToken, getSessionCookieOptions(result.maxAgeMs));
    sendSuccess(res, {
      user: result.user,
      csrfToken: result.csrfToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function logoutController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await logoutSession(req.auth!.session.id, req.auth!.user.id, req.ip, req.header('User-Agent'));
    res.clearCookie(env.COOKIE_NAME, getSessionCookieOptions());
    sendNoContent(res);
  } catch (err) {
    next(err);
  }
}

export function meController(req: Request, res: Response): void {
  const { user, session } = req.auth!;
  const csrfToken = computeCsrfToken(session.id, session.csrfSecret);
  sendSuccess(res, {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      roles: user.roles,
      permissions: Array.from(user.permissions),
    },
    csrfToken,
  });
}

export async function listSessionsController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const sessions = await listUserSessions(req.auth!.user.id, req.auth!.session.id);
    sendSuccess(res, sessions);
  } catch (err) {
    next(err);
  }
}

export async function revokeSessionController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await revokeUserSession(String(req.params.id), req.auth!.user.id);
    sendNoContent(res);
  } catch (err) {
    next(err);
  }
}

export async function forgotPasswordController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body as { email: string };
    await requestPasswordReset(email, req.ip, req.header('User-Agent'));
    sendSuccess(res, {
      message: 'If an active account matches that email, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPasswordController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token, newPassword } = req.body as { token: string; newPassword: string };
    await resetPasswordWithToken(token, newPassword, req.ip, req.header('User-Agent'));
    res.clearCookie(env.COOKIE_NAME, getSessionCookieOptions());
    sendSuccess(res, {
      message: 'Password updated successfully. Please sign in with your new password.',
    });
  } catch (err) {
    next(err);
  }
}
