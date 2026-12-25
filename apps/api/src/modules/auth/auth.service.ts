import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import {
  computeCsrfToken,
  generateOpaqueToken,
  hashPassword,
  sha256Hex,
  verifyPassword,
} from '../../utils/crypto';
import { BadRequestError, ForbiddenError, NotFoundError, UnauthorizedError } from '../../utils/httpError';

const MAX_FAILED_ATTEMPTS = 10;
const LOCKOUT_MINUTES = 15;
const RESET_TOKEN_MINUTES = 30;

export interface LoginContext {
  ipAddress?: string;
  userAgent?: string;
  existingSessionToken?: string;
}

export async function loginAdmin(emailRaw: string, password: string, ctx: LoginContext) {
  const email = emailRaw.toLowerCase().trim();
  const now = new Date();

  const user = await prisma.user.findUnique({
    where: { email },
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
  });

  if (!user || user.deletedAt) {
    throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new ForbiddenError('Account is deactivated. Contact a Super Admin.', 'ACCOUNT_DEACTIVATED');
  }

  if (user.lockedUntil && user.lockedUntil > now) {
    throw new ForbiddenError(
      'Account is temporarily locked due to repeated failed login attempts. Try again later.',
      'ACCOUNT_LOCKED'
    );
  }

  const valid = await verifyPassword(user.passwordHash, password);
  if (!valid) {
    const nextAttempts = user.failedLoginAttempts + 1;
    const lockedUntil =
      nextAttempts >= MAX_FAILED_ATTEMPTS
        ? new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000)
        : null;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: nextAttempts,
        lockedUntil,
      },
    });

    await recordActivityLog({
      actorId: user.id,
      action: 'auth.login_failed',
      entityType: 'user',
      entityId: user.id,
      summary: `Failed login attempt (${nextAttempts}/${MAX_FAILED_ATTEMPTS})`,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });

    throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Session rotation: revoke any prior session cookie + create brand new session inside a transaction
  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const csrfSecret = generateOpaqueToken(24);
  const maxAgeMs = env.SESSION_MAX_TTL_DAYS * 24 * 60 * 60 * 1000;
  const expiresAt = new Date(now.getTime() + maxAgeMs);

  const session = await prisma.$transaction(async (tx) => {
    if (ctx.existingSessionToken) {
      const priorHash = sha256Hex(ctx.existingSessionToken);
      await tx.session.updateMany({
        where: { sessionTokenHash: priorHash, revokedAt: null },
        data: { revokedAt: now },
      });
    }

    await tx.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
      },
    });

    return tx.session.create({
      data: {
        userId: user.id,
        sessionTokenHash: tokenHash,
        csrfSecret,
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ? ctx.userAgent.slice(0, 512) : null,
        expiresAt,
        lastActivityAt: now,
      },
    });
  });

  const roles = user.userRoles.map((ur) => ur.role.slug);
  const permissions = Array.from(
    new Set(
      user.userRoles.flatMap((ur) => ur.role.rolePermissions.map((rp) => rp.permission.code))
    )
  );
  const csrfToken = computeCsrfToken(session.id, session.csrfSecret);

  await recordActivityLog({
    actorId: user.id,
    action: 'auth.login',
    entityType: 'session',
    entityId: session.id,
    summary: `User ${user.email} logged in`,
    ipAddress: ctx.ipAddress,
    userAgent: ctx.userAgent,
  });

  return {
    rawToken,
    maxAgeMs,
    csrfToken,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      roles,
      permissions,
    },
  };
}

export async function logoutSession(sessionId: string, userId: string, ipAddress?: string, userAgent?: string) {
  await prisma.session.update({
    where: { id: sessionId },
    data: { revokedAt: new Date() },
  });

  await recordActivityLog({
    actorId: userId,
    action: 'auth.logout',
    entityType: 'session',
    entityId: sessionId,
    summary: 'User logged out',
    ipAddress,
    userAgent,
  });
}

export async function listUserSessions(userId: string, currentSessionId: string) {
  const now = new Date();
  const sessions = await prisma.session.findMany({
    where: {
      userId,
      revokedAt: null,
      expiresAt: { gt: now },
    },
    orderBy: { lastActivityAt: 'desc' },
    select: {
      id: true,
      ipAddress: true,
      userAgent: true,
      createdAt: true,
      lastActivityAt: true,
      expiresAt: true,
    },
  });

  return sessions.map((s) => ({
    ...s,
    isCurrent: s.id === currentSessionId,
  }));
}

export async function revokeUserSession(sessionId: string, userId: string) {
  const target = await prisma.session.findFirst({
    where: { id: sessionId, userId, revokedAt: null },
  });
  if (!target) {
    throw new NotFoundError('Active session not found', 'SESSION_NOT_FOUND');
  }
  await prisma.session.update({
    where: { id: sessionId },
    data: { revokedAt: new Date() },
  });
}

export async function requestPasswordReset(emailRaw: string, ipAddress?: string, userAgent?: string) {
  const email = emailRaw.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return generic result to prevent user enumeration
  if (!user || !user.isActive || user.deletedAt) {
    return { issued: false as const };
  }

  const rawResetToken = generateOpaqueToken(32);
  const resetHash = sha256Hex(rawResetToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetTokenHash: resetHash,
      passwordResetExpiresAt: expiresAt,
    },
  });

  await recordActivityLog({
    actorId: user.id,
    action: 'auth.password_reset_requested',
    entityType: 'user',
    entityId: user.id,
    summary: `Password reset requested for ${user.email}`,
    ipAddress,
    userAgent,
  });

  return { issued: true as const, rawResetToken, email: user.email };
}

export async function resetPasswordWithToken(
  rawToken: string,
  newPassword: string,
  ipAddress?: string,
  userAgent?: string
) {
  const tokenHash = sha256Hex(rawToken);
  const now = new Date();

  const user = await prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { gt: now },
      deletedAt: null,
      isActive: true,
    },
  });

  if (!user) {
    throw new BadRequestError('Password reset token is invalid or expired', 'RESET_TOKEN_INVALID');
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
    // Revoke all active sessions after password reset
    await tx.session.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: now },
    });
  });

  await recordActivityLog({
    actorId: user.id,
    action: 'auth.password_reset_completed',
    entityType: 'user',
    entityId: user.id,
    summary: `Password reset completed and all sessions revoked for ${user.email}`,
    ipAddress,
    userAgent,
  });
}
