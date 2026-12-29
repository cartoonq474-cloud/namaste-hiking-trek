import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requireAnyPermission, requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { sendCreated, sendSuccess } from '../../utils/response';
import {
  archiveUser,
  createUser,
  getRolesCatalog,
  getTeamOverview,
  getUserDetail,
  listActiveTeamSessions,
  listUsers,
  resetUserPassword,
  restoreUser,
  revokeAllUserSessions,
  revokeTeamSession,
  unlockUserAccount,
  updateUser,
} from './users.service';
import {
  createUserSchema,
  listUsersQuerySchema,
  resetUserPasswordSchema,
  sessionIdParamSchema,
  updateUserSchema,
  userIdParamSchema,
} from './users.validator';

export function createUsersRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireCsrf);

  // Minimal staff directory for assignment dropdowns (does not expose emails or security fields)
  router.get(
    '/assignable',
    requireAnyPermission('inquiries:assign', 'inquiries:read', 'bookings:update', 'users:manage'),
    async (_req, res, next) => {
      try {
        const users = await prisma.user.findMany({
          where: { isActive: true, deletedAt: null },
          orderBy: { fullName: 'asc' },
          select: {
            id: true,
            fullName: true,
            userRoles: {
              select: { role: { select: { slug: true, name: true } } },
            },
          },
        });
        sendSuccess(
          res,
          users.map((u) => ({
            id: u.id,
            fullName: u.fullName,
            roles: u.userRoles.map((ur) => ur.role.name),
          }))
        );
      } catch (err) {
        next(err);
      }
    }
  );

  router.use(requirePermission('users:manage'));

  router.get('/overview', async (_req, res, next) => {
    try {
      const overview = await getTeamOverview();
      sendSuccess(res, overview);
    } catch (err) {
      next(err);
    }
  });

  // Read-only roles & permissions catalog for Team & Access UI (administrators can inspect roles)
  router.get('/roles-catalog', async (_req, res, next) => {
    try {
      const catalog = await getRolesCatalog();
      sendSuccess(res, catalog);
    } catch (err) {
      next(err);
    }
  });

  router.get('/sessions/active', async (req, res, next) => {
    try {
      const sessions = await listActiveTeamSessions({
        actorId: req.auth!.user.id,
        actorRoles: req.auth!.user.roles,
        currentSessionId: req.auth!.session.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendSuccess(res, sessions);
    } catch (err) {
      next(err);
    }
  });

  router.delete(
    '/sessions/:sessionId',
    validate({ params: sessionIdParamSchema }),
    async (req, res, next) => {
      try {
        const result = await revokeTeamSession(String(req.params.sessionId), {
          actorId: req.auth!.user.id,
          actorRoles: req.auth!.user.roles,
          currentSessionId: req.auth!.session.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/', validate({ query: listUsersQuerySchema }), async (req, res, next) => {
    try {
      const { page, limit, q, role, status, sort } = req.query as unknown as {
        page: number;
        limit: number;
        q?: string;
        role?: string;
        status?: 'all' | 'active' | 'inactive' | 'locked' | 'never_logged_in' | 'archived';
        sort?: 'newest' | 'name_asc' | 'last_login';
      };
      const result = await listUsers({ page, limit, q, role, status, sort });
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', validate({ params: userIdParamSchema }), async (req, res, next) => {
    try {
      const detail = await getUserDetail(String(req.params.id));
      sendSuccess(res, detail);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate({ body: createUserSchema }), async (req, res, next) => {
    try {
      const created = await createUser(req.body, {
        actorId: req.auth!.user.id,
        actorRoles: req.auth!.user.roles,
        currentSessionId: req.auth!.session.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/:id',
    validate({ params: userIdParamSchema, body: updateUserSchema }),
    async (req, res, next) => {
      try {
        const updated = await updateUser(String(req.params.id), req.body, {
          actorId: req.auth!.user.id,
          actorRoles: req.auth!.user.roles,
          currentSessionId: req.auth!.session.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/reset-password',
    validate({ params: userIdParamSchema, body: resetUserPasswordSchema }),
    async (req, res, next) => {
      try {
        const { newPassword } = req.body as { newPassword: string };
        const result = await resetUserPassword(String(req.params.id), newPassword, {
          actorId: req.auth!.user.id,
          actorRoles: req.auth!.user.roles,
          currentSessionId: req.auth!.session.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/unlock',
    validate({ params: userIdParamSchema }),
    async (req, res, next) => {
      try {
        const result = await unlockUserAccount(String(req.params.id), {
          actorId: req.auth!.user.id,
          actorRoles: req.auth!.user.roles,
          currentSessionId: req.auth!.session.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/revoke-sessions',
    validate({ params: userIdParamSchema }),
    async (req, res, next) => {
      try {
        const result = await revokeAllUserSessions(String(req.params.id), {
          actorId: req.auth!.user.id,
          actorRoles: req.auth!.user.roles,
          currentSessionId: req.auth!.session.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/:id',
    validate({ params: userIdParamSchema }),
    async (req, res, next) => {
      try {
        const result = await archiveUser(String(req.params.id), {
          actorId: req.auth!.user.id,
          actorRoles: req.auth!.user.roles,
          currentSessionId: req.auth!.session.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/restore',
    validate({ params: userIdParamSchema }),
    async (req, res, next) => {
      try {
        const result = await restoreUser(String(req.params.id), {
          actorId: req.auth!.user.id,
          actorRoles: req.auth!.user.roles,
          currentSessionId: req.auth!.session.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
