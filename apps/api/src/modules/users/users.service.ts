import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { hashPassword } from '../../utils/crypto';
import { ConflictError, ForbiddenError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';

export interface ActorMeta {
  actorId: string;
  actorRoles: string[];
  ipAddress?: string;
  userAgent?: string;
}

export async function listUsers(page: number, limit: number, q?: string) {
  const { skip, take } = getPaginationOffsets(page, limit);
  const where = {
    deletedAt: null,
    ...(q
      ? {
          OR: [
            { email: { contains: q, mode: 'insensitive' as const } },
            { fullName: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        userRoles: { include: { role: { select: { id: true, name: true, slug: true } } } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const data = rows.map((u) => ({
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    avatarUrl: u.avatarUrl,
    isActive: u.isActive,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
    roles: u.userRoles.map((ur) => ur.role),
  }));

  return { data, meta: buildPaginationMeta(page, limit, total) };
}

export async function createUser(
  input: { email: string; fullName: string; password: string; roleSlugs: string[]; isActive: boolean },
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
    isActive: created.isActive,
    roles: roles.map((r) => ({ id: r.id, name: r.name, slug: r.slug })),
  };
}

export async function updateUser(
  userId: string,
  input: { fullName?: string; isActive?: boolean; roleSlugs?: string[] },
  actor: ActorMeta
) {
  const target = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: { userRoles: { include: { role: true } } },
  });
  if (!target) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const isSuperAdmin = actor.actorRoles.includes('super_admin');
  const targetIsSuperAdmin = target.userRoles.some((ur) => ur.role.slug === 'super_admin');

  if (!isSuperAdmin && (targetIsSuperAdmin || input.roleSlugs?.includes('super_admin'))) {
    throw new ForbiddenError('Only a Super Admin can modify Super Admin accounts or roles', 'SUPER_ADMIN_REQUIRED');
  }

  if (userId === actor.actorId && input.isActive === false) {
    throw new ForbiddenError('You cannot deactivate your own account', 'SELF_DEACTIVATE_FORBIDDEN');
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
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });

    if (roles) {
      await tx.userRole.deleteMany({ where: { userId } });
      await tx.userRole.createMany({
        data: roles.map((r) => ({ userId, roleId: r.id })),
      });
    }

    // Revoke all active sessions if account deactivated or roles changed
    if (input.isActive === false || roles) {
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
    metadata: { isActive: input.isActive, roleSlugs: input.roleSlugs },
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return {
    id: updated.id,
    email: updated.email,
    fullName: updated.fullName,
    isActive: updated.isActive,
  };
}
