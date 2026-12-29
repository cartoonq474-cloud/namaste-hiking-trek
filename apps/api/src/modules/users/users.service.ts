import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { hashPassword } from '../../utils/crypto';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';

export interface ActorMeta {
  actorId: string;
  actorRoles: string[];
  currentSessionId?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface ListUsersFilters {
  page: number;
  limit: number;
  q?: string;
  role?: string;
  status?: 'all' | 'active' | 'inactive' | 'locked' | 'never_logged_in' | 'archived';
  sort?: 'newest' | 'name_asc' | 'last_login';
}

function assertCanModifySuperAdmin(actor: ActorMeta, targetIsSuperAdmin: boolean, assignsSuperAdmin = false) {
  const isSuperAdmin = actor.actorRoles.includes('super_admin');
  if (!isSuperAdmin && (targetIsSuperAdmin || assignsSuperAdmin)) {
    throw new ForbiddenError('Only a Super Admin can modify Super Admin accounts or roles', 'SUPER_ADMIN_REQUIRED');
  }
}

async function ensureNotLastSuperAdmin(targetUserId: string) {
  const otherActiveSuperAdmins = await prisma.user.count({
    where: {
      id: { not: targetUserId },
      isActive: true,
      deletedAt: null,
      userRoles: { some: { role: { slug: 'super_admin' } } },
    },
  });
  if (otherActiveSuperAdmins === 0) {
    throw new ForbiddenError(
      'Cannot remove, deactivate, or demote the last active Super Admin account',
      'LAST_SUPER_ADMIN_PROTECTED'
    );
  }
}

export async function listUsers(
  pageOrFilters: number | ListUsersFilters,
  limitArg?: number,
  qArg?: string
) {
  const filters: ListUsersFilters =
    typeof pageOrFilters === 'number'
      ? { page: pageOrFilters, limit: limitArg ?? 20, q: qArg, status: 'all', sort: 'newest' }
      : pageOrFilters;

  const { page, limit, q, role, status = 'all', sort = 'newest' } = filters;
  const { skip, take } = getPaginationOffsets(page, limit);
  const now = new Date();

  const where: Record<string, unknown> = {};
  if (status === 'archived') {
    where.deletedAt = { not: null };
  } else {
    where.deletedAt = null;
    if (status === 'active') {
      where.isActive = true;
    } else if (status === 'inactive') {
      where.isActive = false;
    } else if (status === 'locked') {
      where.lockedUntil = { gt: now };
    } else if (status === 'never_logged_in') {
      where.lastLoginAt = null;
    }
  }

  if (role) {
    where.userRoles = { some: { role: { slug: role } } };
  }

  if (q && q.trim()) {
    const query = q.trim();
    where.OR = [
      { email: { contains: query, mode: 'insensitive' as const } },
      { fullName: { contains: query, mode: 'insensitive' as const } },
    ];
  }

  const orderBy =
    sort === 'name_asc'
      ? { fullName: 'asc' as const }
      : sort === 'last_login'
        ? [{ lastLoginAt: 'desc' as const }, { createdAt: 'desc' as const }]
        : { createdAt: 'desc' as const };

  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy,
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        isActive: true,
        failedLoginAttempts: true,
        lockedUntil: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        userRoles: {
          include: {
            role: { select: { id: true, name: true, slug: true, isSystem: true } },
          },
        },
        _count: {
          select: {
            sessions: { where: { revokedAt: null, expiresAt: { gt: now } } },
            assignedInquiries: true,
            assignedBookings: true,
            authoredBlogs: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const data = rows.map((u) => {
    const lockedUntil = u.lockedUntil ?? null;
    const isLocked = Boolean(lockedUntil && new Date(lockedUntil).getTime() > now.getTime());
    const counts = (u as unknown as {
      _count?: {
        sessions?: number;
        assignedInquiries?: number;
        assignedBookings?: number;
        authoredBlogs?: number;
      };
    })._count;

    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      avatarUrl: u.avatarUrl,
      isActive: u.isActive,
      failedLoginAttempts: u.failedLoginAttempts ?? 0,
      lockedUntil,
      isLocked,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt ?? u.createdAt,
      deletedAt: u.deletedAt ?? null,
      roles: u.userRoles.map((ur) => ({
        id: ur.role.id,
        name: ur.role.name,
        slug: ur.role.slug,
        isSystem: ur.role.isSystem ?? true,
      })),
      activeSessionCount: counts?.sessions ?? 0,
      workload: {
        assignedInquiries: counts?.assignedInquiries ?? 0,
        assignedBookings: counts?.assignedBookings ?? 0,
        authoredBlogs: counts?.authoredBlogs ?? 0,
      },
    };
  });

  return { data, meta: buildPaginationMeta(page, limit, total) };
}

export async function getTeamOverview() {
  const now = new Date();
  const [
    totalStaff,
    activeStaff,
    inactiveStaff,
    lockedStaff,
    neverSignedIn,
    archivedStaff,
    activeSessionsCount,
    roles,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { deletedAt: null, isActive: true } }),
    prisma.user.count({ where: { deletedAt: null, isActive: false } }),
    prisma.user.count({ where: { deletedAt: null, lockedUntil: { gt: now } } }),
    prisma.user.count({ where: { deletedAt: null, lastLoginAt: null } }),
    prisma.user.count({ where: { deletedAt: { not: null } } }),
    prisma.session.count({
      where: {
        revokedAt: null,
        expiresAt: { gt: now },
        user: { deletedAt: null, isActive: true },
      },
    }),
    prisma.role.findMany({
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
      select: {
        id: true,
        slug: true,
        name: true,
        isSystem: true,
        _count: {
          select: {
            userRoles: { where: { user: { deletedAt: null } } },
            rolePermissions: true,
          },
        },
      },
    }),
  ]);

  const roleBreakdown = roles.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    isSystem: r.isSystem,
    userCount: r._count?.userRoles ?? 0,
    permissionCount: r._count?.rolePermissions ?? 0,
  }));

  return {
    totalStaff,
    activeStaff,
    inactiveStaff,
    lockedStaff,
    neverSignedIn,
    archivedStaff,
    activeSessionsCount,
    totalRoles: roles.length,
    customRolesCount: roles.filter((r) => !r.isSystem).length,
    roleBreakdown,
  };
}

export async function getRolesCatalog() {
  const [roles, permissions] = await Promise.all([
    prisma.role.findMany({
      orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
      include: {
        rolePermissions: {
          include: { permission: { select: { code: true, module: true, action: true } } },
        },
        _count: {
          select: {
            userRoles: { where: { user: { deletedAt: null } } },
          },
        },
      },
    }),
    prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { action: 'asc' }],
      select: { id: true, code: true, module: true, action: true, description: true },
    }),
  ]);

  return {
    roles: roles.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      isSystem: r.isSystem,
      userCount: r._count?.userRoles ?? 0,
      permissions: r.rolePermissions.map((rp) => rp.permission.code),
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
    permissions,
  };
}

export async function getUserDetail(userId: string) {
  const now = new Date();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      avatarUrl: true,
      isActive: true,
      failedLoginAttempts: true,
      lockedUntil: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      deletedAt: true,
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: { select: { code: true, module: true, action: true } },
                },
              },
            },
          },
        },
      },
      sessions: {
        where: { revokedAt: null, expiresAt: { gt: now } },
        orderBy: { lastActivityAt: 'desc' },
        select: {
          id: true,
          ipAddress: true,
          userAgent: true,
          createdAt: true,
          lastActivityAt: true,
          expiresAt: true,
        },
      },
      _count: {
        select: {
          assignedInquiries: true,
          assignedBookings: true,
          authoredBlogs: true,
          uploadedMedia: true,
        },
      },
    },
  });

  if (!user) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const recentActivity = await prisma.activityLog.findMany({
    where: {
      OR: [
        { actorId: user.id },
        { entityType: 'user', entityId: user.id },
      ],
    },
    orderBy: { createdAt: 'desc' },
    take: 15,
    include: {
      actor: { select: { id: true, fullName: true, email: true } },
    },
  });

  const permissions = Array.from(
    new Set(
      user.userRoles.flatMap((ur) => ur.role.rolePermissions.map((rp) => rp.permission.code))
    )
  ).sort();

  const lockedUntil = user.lockedUntil ?? null;
  const isLocked = Boolean(lockedUntil && new Date(lockedUntil).getTime() > now.getTime());

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    failedLoginAttempts: user.failedLoginAttempts ?? 0,
    lockedUntil,
    isLocked,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    deletedAt: user.deletedAt,
    roles: user.userRoles.map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
      slug: ur.role.slug,
      description: ur.role.description,
      isSystem: ur.role.isSystem,
    })),
    effectivePermissions: permissions,
    activeSessions: user.sessions,
    workload: {
      assignedInquiries: user._count?.assignedInquiries ?? 0,
      assignedBookings: user._count?.assignedBookings ?? 0,
      authoredBlogs: user._count?.authoredBlogs ?? 0,
      uploadedMedia: user._count?.uploadedMedia ?? 0,
    },
    recentActivity: recentActivity.map((log) => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      summary: log.summary,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt,
      actor: log.actor,
    })),
  };
}

export async function createUser(
  input: {
    email: string;
    fullName: string;
    password: string;
    roleSlugs: string[];
    isActive: boolean;
    avatarUrl?: string | null;
  },
  actor: ActorMeta
) {
  const isSuperAdmin = actor.actorRoles.includes('super_admin');
  if (!isSuperAdmin && input.roleSlugs.includes('super_admin')) {
    throw new ForbiddenError('Only a Super Admin can assign the super_admin role', 'SUPER_ADMIN_REQUIRED');
  }

  const email = input.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ConflictError('A user with this email already exists', 'EMAIL_EXISTS');
  }

  const roles = await prisma.role.findMany({ where: { slug: { in: input.roleSlugs } } });
  if (roles.length !== input.roleSlugs.length) {
    throw new NotFoundError('One or more specified roles do not exist', 'ROLE_NOT_FOUND');
  }

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        fullName: input.fullName,
        avatarUrl: input.avatarUrl ?? null,
        passwordHash,
        isActive: input.isActive,
      },
    });
    await tx.userRole.createMany({
      data: roles.map((r) => ({ userId: user.id, roleId: r.id })),
    });
    return user;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.create',
    entityType: 'user',
    entityId: created.id,
    summary: `Created staff account ${created.email} with roles [${input.roleSlugs.join(', ')}]`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return {
    id: created.id,
    email: created.email,
    fullName: created.fullName,
    avatarUrl: created.avatarUrl ?? null,
    isActive: created.isActive,
    roles: roles.map((r) => ({ id: r.id, name: r.name, slug: r.slug })),
  };
}

export async function updateUser(
  userId: string,
  input: {
    email?: string;
    fullName?: string;
    isActive?: boolean;
    roleSlugs?: string[];
    avatarUrl?: string | null;
  },
  actor: ActorMeta
) {
  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { userRoles: { include: { role: true } } },
  });
  if (!target) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const targetIsSuperAdmin = target.userRoles.some((ur) => ur.role.slug === 'super_admin');
  assertCanModifySuperAdmin(actor, targetIsSuperAdmin, Boolean(input.roleSlugs?.includes('super_admin')));

  if (userId === actor.actorId && input.isActive === false) {
    throw new ForbiddenError('You cannot deactivate your own account', 'SELF_DEACTIVATE_FORBIDDEN');
  }

  const removingSuperAdmin =
    targetIsSuperAdmin &&
    (input.isActive === false ||
      (input.roleSlugs !== undefined && !input.roleSlugs.includes('super_admin')));
  if (removingSuperAdmin) {
    await ensureNotLastSuperAdmin(userId);
  }

  let normalizedEmail: string | undefined;
  let emailChanged = false;
  if (input.email !== undefined) {
    normalizedEmail = input.email.toLowerCase().trim();
    if (normalizedEmail !== target.email) {
      const conflict = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (conflict && conflict.id !== userId) {
        throw new ConflictError('Another staff member is already using this email address', 'EMAIL_EXISTS');
      }
      emailChanged = true;
    }
  }

  const roles = input.roleSlugs
    ? await prisma.role.findMany({ where: { slug: { in: input.roleSlugs } } })
    : null;
  if (input.roleSlugs && roles && roles.length !== input.roleSlugs.length) {
    throw new NotFoundError('One or more specified roles do not exist', 'ROLE_NOT_FOUND');
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });

    if (roles) {
      await tx.userRole.deleteMany({ where: { userId } });
      await tx.userRole.createMany({
        data: roles.map((r) => ({ userId, roleId: r.id })),
      });
    }

    // Revoke active sessions if account deactivated, email changed, or roles changed
    if (input.isActive === false || roles || emailChanged) {
      await tx.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      });
    }

    return user;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.update',
    entityType: 'user',
    entityId: updated.id,
    summary: `Updated staff account ${updated.email}`,
    metadata: {
      isActive: input.isActive,
      roleSlugs: input.roleSlugs,
      emailChanged,
    },
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return {
    id: updated.id,
    email: updated.email,
    fullName: updated.fullName,
    avatarUrl: updated.avatarUrl ?? null,
    isActive: updated.isActive,
  };
}

export async function resetUserPassword(userId: string, newPassword: string, actor: ActorMeta) {
  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { userRoles: { include: { role: true } } },
  });
  if (!target) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const targetIsSuperAdmin = target.userRoles.some((ur) => ur.role.slug === 'super_admin');
  assertCanModifySuperAdmin(actor, targetIsSuperAdmin);

  const passwordHash = await hashPassword(newPassword);
  const now = new Date();

  const revokedCount = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        failedLoginAttempts: 0,
        lockedUntil: null,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
      },
    });
    const revoked = await tx.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: now },
    });
    return revoked.count;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.reset_password',
    entityType: 'user',
    entityId: target.id,
    summary: `Reset password and signed out active sessions for ${target.email}`,
    metadata: { revokedSessions: revokedCount },
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return { id: target.id, email: target.email, revokedSessions: revokedCount };
}

export async function unlockUserAccount(userId: string, actor: ActorMeta) {
  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { userRoles: { include: { role: true } } },
  });
  if (!target) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const targetIsSuperAdmin = target.userRoles.some((ur) => ur.role.slug === 'super_admin');
  assertCanModifySuperAdmin(actor, targetIsSuperAdmin);

  await prisma.user.update({
    where: { id: userId },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.unlock',
    entityType: 'user',
    entityId: target.id,
    summary: `Unlocked staff account ${target.email}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return { id: target.id, email: target.email, unlocked: true };
}

export async function revokeAllUserSessions(userId: string, actor: ActorMeta) {
  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { userRoles: { include: { role: true } } },
  });
  if (!target) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const targetIsSuperAdmin = target.userRoles.some((ur) => ur.role.slug === 'super_admin');
  assertCanModifySuperAdmin(actor, targetIsSuperAdmin);

  const now = new Date();
  const where: Record<string, unknown> = {
    userId,
    revokedAt: null,
    expiresAt: { gt: now },
  };
  // When signing out own devices, preserve the caller's current session so they aren't kicked out mid-action
  if (userId === actor.actorId && actor.currentSessionId) {
    where.id = { not: actor.currentSessionId };
  }

  const result = await prisma.session.updateMany({
    where,
    data: { revokedAt: now },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.revoke_sessions',
    entityType: 'user',
    entityId: target.id,
    summary:
      userId === actor.actorId
        ? `Signed out ${result.count} other active session(s) for ${target.email}`
        : `Force signed out ${result.count} active session(s) for ${target.email}`,
    metadata: { revokedCount: result.count },
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return { id: target.id, revokedCount: result.count };
}

export async function archiveUser(userId: string, actor: ActorMeta) {
  if (userId === actor.actorId) {
    throw new ForbiddenError('You cannot archive your own account', 'SELF_ARCHIVE_FORBIDDEN');
  }

  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { userRoles: { include: { role: true } } },
  });
  if (!target) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const targetIsSuperAdmin = target.userRoles.some((ur) => ur.role.slug === 'super_admin');
  assertCanModifySuperAdmin(actor, targetIsSuperAdmin);

  if (targetIsSuperAdmin) {
    await ensureNotLastSuperAdmin(userId);
  }

  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { deletedAt: now, isActive: false },
    });
    await tx.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: now },
    });
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.archive',
    entityType: 'user',
    entityId: target.id,
    summary: `Archived staff account ${target.email}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return { id: target.id, email: target.email, archived: true };
}

export async function restoreUser(userId: string, actor: ActorMeta) {
  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: { not: null } },
    include: { userRoles: { include: { role: true } } },
  });
  if (!target) {
    throw new NotFoundError('Archived user not found', 'USER_NOT_FOUND');
  }

  const targetIsSuperAdmin = target.userRoles.some((ur) => ur.role.slug === 'super_admin');
  assertCanModifySuperAdmin(actor, targetIsSuperAdmin);

  await prisma.user.update({
    where: { id: userId },
    data: {
      deletedAt: null,
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.restore',
    entityType: 'user',
    entityId: target.id,
    summary: `Restored staff account ${target.email}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return { id: target.id, email: target.email, restored: true };
}

export async function listActiveTeamSessions(actor: ActorMeta) {
  const now = new Date();
  const isSuperAdmin = actor.actorRoles.includes('super_admin');

  const sessions = await prisma.session.findMany({
    where: {
      revokedAt: null,
      expiresAt: { gt: now },
      user: {
        deletedAt: null,
        isActive: true,
        ...(isSuperAdmin
          ? {}
          : {
              NOT: {
                userRoles: { some: { role: { slug: 'super_admin' } } },
              },
            }),
      },
    },
    orderBy: { lastActivityAt: 'desc' },
    take: 100,
    select: {
      id: true,
      ipAddress: true,
      userAgent: true,
      createdAt: true,
      lastActivityAt: true,
      expiresAt: true,
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          avatarUrl: true,
          userRoles: { include: { role: { select: { name: true, slug: true } } } },
        },
      },
    },
  });

  return sessions.map((s) => ({
    id: s.id,
    ipAddress: s.ipAddress,
    userAgent: s.userAgent,
    createdAt: s.createdAt,
    lastActivityAt: s.lastActivityAt,
    expiresAt: s.expiresAt,
    isCurrent: s.id === actor.currentSessionId,
    user: {
      id: s.user.id,
      fullName: s.user.fullName,
      email: s.user.email,
      avatarUrl: s.user.avatarUrl,
      roles: s.user.userRoles.map((ur) => ur.role),
    },
  }));
}

export async function revokeTeamSession(sessionId: string, actor: ActorMeta) {
  const session = await prisma.session.findFirst({
    where: { id: sessionId, revokedAt: null },
    include: {
      user: {
        include: { userRoles: { include: { role: true } } },
      },
    },
  });
  if (!session) {
    throw new NotFoundError('Active session not found', 'SESSION_NOT_FOUND');
  }
  if (session.id === actor.currentSessionId) {
    throw new BadRequestError('Use Sign Out to end your current session', 'CANNOT_REVOKE_CURRENT_SESSION');
  }

  const targetIsSuperAdmin = session.user.userRoles.some((ur) => ur.role.slug === 'super_admin');
  assertCanModifySuperAdmin(actor, targetIsSuperAdmin);

  await prisma.session.update({
    where: { id: sessionId },
    data: { revokedAt: new Date() },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'users.revoke_session',
    entityType: 'session',
    entityId: sessionId,
    summary: `Revoked active session for ${session.user.email}`,
    metadata: { targetUserId: session.userId, ipAddress: session.ipAddress },
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return { id: sessionId, revoked: true };
}
