import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { paginationQuerySchema } from '../../utils/pagination';
import { sendCreated, sendSuccess } from '../../utils/response';
import { createUser, listUsers, updateUser } from './users.service';
import { createUserSchema, updateUserSchema, userIdParamSchema } from './users.validator';

export function createUsersRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireCsrf, requirePermission('users:manage'));

  router.get('/', validate({ query: paginationQuerySchema }), async (req, res, next) => {
    try {
      const { page, limit, q } = req.query as unknown as { page: number; limit: number; q?: string };
      const result = await listUsers(page, limit, q);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate({ body: createUserSchema }), async (req, res, next) => {
    try {
      const created = await createUser(req.body, {
        actorId: req.auth!.user.id,
        actorRoles: req.auth!.user.roles,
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
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
