import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { sha256Hex } from '../utils/crypto';
import { UnauthorizedError } from '../utils/httpError';

export interface AuthUserContext {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  roles: string[];
  permissions: Set<string>;
}

export interface AuthSessionContext {
  id: string;
  csrfSecret: string;
  expiresAt: Date;
  lastActivityAt: Date;
}

export interface RequestAuthContext {
  user: AuthUserContext;
  session: AuthSessionContext;
}

declare global {
  namespace Express {
    interface Request {
      auth?: RequestAuthContext;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const rawToken = req.cookies?.[env.COOKIE_NAME];
    if (!rawToken || typeof rawToken !== 'string') {
      throw new UnauthorizedError('Authentication required', 'AUTH_REQUIRED');
    }

    const tokenHash = sha256Hex(rawToken);
    const session = await prisma.session.findUnique({
      where: { sessionTokenHash: tokenHash },
      include: {
        user: {
          include: {
            userRoles: {
              include: {
                role: {
                  include: {
                    rolePermissions: {
                      include: { permission: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    const now = new Date();
    if (!session || session.revokedAt || session.expiresAt <= now) {
      throw new UnauthorizedError('Session is invalid or expired', 'SESSION_INVALID');
    }

    const idleLimitMs = env.SESSION_IDLE_TTL_HOURS * 60 * 60 * 1000;
    if (now.getTime() - session.lastActivityAt.getTime() > idleLimitMs) {
      await prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: now },
      });
      throw new UnauthorizedError('Session expired due to inactivity', 'SESSION_IDLE_EXPIRED');
    }

    if (!session.user || !session.user.isActive || session.user.deletedAt) {
      throw new UnauthorizedError('Account is inactive', 'ACCOUNT_INACTIVE');
    }

    const roles = session.user.userRoles.map((ur) => ur.role.slug);
    const permissions = new Set<string>();
    for (const ur of session.user.userRoles) {
      for (const rp of ur.role.rolePermissions) {
        permissions.add(rp.permission.code);
      }
    }

    // Touch session activity timestamp asynchronously (throttled to >60s intervals)
    if (now.getTime() - session.lastActivityAt.getTime() > 60_000) {
      prisma.session
        .update({ where: { id: session.id }, data: { lastActivityAt: now } })
        .catch(() => {});
    }

    req.auth = {
      user: {
        id: session.user.id,
        email: session.user.email,
        fullName: session.user.fullName,
        avatarUrl: session.user.avatarUrl,
        roles,
        permissions,
      },
      session: {
        id: session.id,
        csrfSecret: session.csrfSecret,
        expiresAt: session.expiresAt,
        lastActivityAt: session.lastActivityAt,
      },
    };

    next();
  } catch (err) {
    next(err);
  }
}
