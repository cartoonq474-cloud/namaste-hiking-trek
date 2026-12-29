import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ConflictError, ForbiddenError, NotFoundError } from '../../utils/httpError';
import { sendCreated, sendSuccess } from '../../utils/response';

const roleIdParamSchema = z.object({ id: z.string().uuid() });

const createRoleSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9_]{1,63}$/, 'Slug must start with a letter and use lowercase letters, numbers, or underscores')
    .optional(),
  description: z.string().trim().max(500).optional().default(''),
  permissionCodes: z.array(z.string().min(1)).min(1, 'Select at least one permission'),
});

const updateRoleSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional(),
});

const updateRolePermissionsSchema = z.object({
  permissionCodes: z.array(z.string().min(1)).min(1, 'Select at least one permission'),
});

function slugifyRoleName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

export function createRolesRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireCsrf, requirePermission('roles:manage'));

  router.get('/', async (_req, res, next) => {
    try {
      const roles = await prisma.role.findMany({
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
      });
      const data = roles.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        isSystem: r.isSystem,
        userCount: (r as unknown as { _count?: { userRoles?: number } })._count?.userRoles ?? 0,
        permissions: r.rolePermissions.map((rp) => rp.permission.code),
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
      sendSuccess(res, data);
    } catch (err) {
      next(err);
    }
  });

  router.get('/permissions', async (_req, res, next) => {
    try {
      const permissions = await prisma.permission.findMany({
        orderBy: [{ module: 'asc' }, { action: 'asc' }],
      });
      sendSuccess(res, permissions);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate({ body: createRoleSchema }), async (req, res, next) => {
    try {
      const { name, description, permissionCodes } = req.body as {
        name: string;
        slug?: string;
        description?: string;
        permissionCodes: string[];
      };
      const slug = (req.body.slug as string | undefined) || slugifyRoleName(name);
      if (!slug || !/^[a-z][a-z0-9_]{1,63}$/.test(slug)) {
        throw new ConflictError('Please provide a valid role slug starting with a letter', 'INVALID_ROLE_SLUG');
      }

      const existing = await prisma.role.findUnique({ where: { slug } });
      if (existing) {
        throw new ConflictError(`A role with slug "${slug}" already exists`, 'ROLE_EXISTS');
      }

      const uniqueCodes = Array.from(new Set(permissionCodes));
      const perms = await prisma.permission.findMany({
        where: { code: { in: uniqueCodes } },
      });
      if (perms.length !== uniqueCodes.length) {
        throw new NotFoundError('One or more permission codes are invalid', 'PERMISSION_NOT_FOUND');
      }

      const created = await prisma.$transaction(async (tx) => {
        const role = await tx.role.create({
          data: {
            name,
            slug,
            description: description || null,
            isSystem: false,
          },
        });
        await tx.rolePermission.createMany({
          data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
        });
        return role;
      });

      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'roles.create',
        entityType: 'role',
        entityId: created.id,
        summary: `Created custom role "${created.name}" (${created.slug}) with ${uniqueCodes.length} permissions`,
        metadata: { slug: created.slug, permissionCodes: uniqueCodes },
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });

      sendCreated(res, {
        id: created.id,
        name: created.name,
        slug: created.slug,
        description: created.description,
        isSystem: created.isSystem,
        userCount: 0,
        permissions: uniqueCodes,
      });
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/:id',
    validate({ params: roleIdParamSchema, body: updateRoleSchema }),
    async (req, res, next) => {
      try {
        const role = await prisma.role.findUnique({ where: { id: String(req.params.id) } });
        if (!role) {
          throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
        }
        if (role.slug === 'super_admin') {
          throw new ForbiddenError('Cannot modify the super_admin system role', 'SYSTEM_ROLE_LOCKED');
        }

        const { name, description } = req.body as { name?: string; description?: string };
        const updated = await prisma.role.update({
          where: { id: role.id },
          data: {
            ...(!role.isSystem && name !== undefined ? { name } : {}),
            ...(description !== undefined ? { description: description || null } : {}),
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'roles.update',
          entityType: 'role',
          entityId: role.id,
          summary: `Updated details for role "${updated.name}"`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, {
          id: updated.id,
          name: updated.name,
          slug: updated.slug,
          description: updated.description,
          isSystem: updated.isSystem,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id/permissions',
    validate({ params: roleIdParamSchema, body: updateRolePermissionsSchema }),
    async (req, res, next) => {
      try {
        const role = await prisma.role.findUnique({ where: { id: String(req.params.id) } });
        if (!role) {
          throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
        }
        if (role.slug === 'super_admin') {
          throw new ForbiddenError('Cannot modify permissions of the super_admin role', 'SYSTEM_ROLE_LOCKED');
        }

        const { permissionCodes } = req.body as { permissionCodes: string[] };
        const uniqueCodes = Array.from(new Set(permissionCodes));
        const perms = await prisma.permission.findMany({
          where: { code: { in: uniqueCodes } },
        });
        if (perms.length !== uniqueCodes.length) {
          throw new NotFoundError('One or more permission codes are invalid', 'PERMISSION_NOT_FOUND');
        }

        await prisma.$transaction(async (tx) => {
          await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
          await tx.rolePermission.createMany({
            data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
          });
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'roles.update_permissions',
          entityType: 'role',
          entityId: role.id,
          summary: `Updated permissions for role "${role.name}" (${uniqueCodes.length} permissions)`,
          metadata: { permissionCodes: uniqueCodes },
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, { id: role.id, slug: role.slug, permissions: uniqueCodes });
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/:id',
    validate({ params: roleIdParamSchema }),
    async (req, res, next) => {
      try {
        const role = await prisma.role.findUnique({
          where: { id: String(req.params.id) },
          include: {
            _count: {
              select: {
                userRoles: { where: { user: { deletedAt: null } } },
              },
            },
          },
        });
        if (!role) {
          throw new NotFoundError('Role not found', 'ROLE_NOT_FOUND');
        }
        if (role.isSystem) {
          throw new ForbiddenError('Built-in system roles cannot be deleted', 'SYSTEM_ROLE_LOCKED');
        }
        const assignedCount = (role as unknown as { _count?: { userRoles?: number } })._count?.userRoles ?? 0;
        if (assignedCount > 0) {
          throw new ConflictError(
            `Cannot delete "${role.name}" while ${assignedCount} active staff member${assignedCount === 1 ? ' is' : 's are'} assigned to it`,
            'ROLE_IN_USE'
          );
        }

        await prisma.role.delete({ where: { id: role.id } });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'roles.delete',
          entityType: 'role',
          entityId: role.id,
          summary: `Deleted custom role "${role.name}" (${role.slug})`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, { id: role.id, deleted: true });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
