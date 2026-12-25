import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ForbiddenError, NotFoundError } from '../../utils/httpError';
import { sendSuccess } from '../../utils/response';

const roleIdParamSchema = z.object({ id: z.string().uuid() });
const updateRolePermissionsSchema = z.object({
  permissionCodes: z.array(z.string().min(1)).min(1),
});

export function createRolesRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireCsrf, requirePermission('roles:manage'));

  router.get('/', async (_req, res, next) => {
    try {
      const roles = await prisma.role.findMany({
        orderBy: { name: 'asc' },
        include: {
          rolePermissions: {
            include: { permission: { select: { code: true, module: true, action: true } } },
          },
        },
      });
      const data = roles.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        isSystem: r.isSystem,
        permissions: r.rolePermissions.map((rp) => rp.permission.code),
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
        const perms = await prisma.permission.findMany({
          where: { code: { in: permissionCodes } },
        });
        if (perms.length !== permissionCodes.length) {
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
          summary: `Updated permissions for role ${role.slug}`,
          metadata: { permissionCodes },
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, { id: role.id, slug: role.slug, permissions: permissionCodes });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
