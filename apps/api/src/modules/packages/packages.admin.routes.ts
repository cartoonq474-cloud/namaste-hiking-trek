import { PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { ForbiddenError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  createTrekPackage,
  getAdminTrekById,
  listAdminTreks,
  softDeleteTrekPackage,
  updateTrekPackage,
  updateTrekStatus,
} from './packages.service';
import {
  adminTreksQuerySchema,
  createTrekPackageSchema,
  trekIdParamSchema,
  updateTrekPackageSchema,
  updateTrekStatusSchema,
} from './packages.validator';

function ensureCanPublish(req: Express.Request, targetStatus?: PublicationStatus) {
  if (targetStatus === PublicationStatus.PUBLISHED || targetStatus === PublicationStatus.SCHEDULED) {
    const auth = (req as any).auth;
    if (!auth.user.roles.includes('super_admin') && !auth.user.permissions.has('packages:publish')) {
      throw new ForbiddenError('Publishing or scheduling packages requires packages:publish permission', 'INSUFFICIENT_PERMISSIONS');
    }
  }
}

export function createAdminPackagesRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireCsrf);

  router.get(
    '/',
    requirePermission('packages:read'),
    validate({ query: adminTreksQuerySchema }),
    async (req, res, next) => {
      try {
        const result = await listAdminTreks(req.query as any);
        sendSuccess(res, result.data, 200, result.meta);
      } catch (err) {
        next(err);
      }
    }
  );

  router.get(
    '/:id',
    requirePermission('packages:read'),
    validate({ params: trekIdParamSchema }),
    async (req, res, next) => {
      try {
        const trek = await getAdminTrekById(String(req.params.id));
        sendSuccess(res, trek);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/',
    requirePermission('packages:create'),
    validate({ body: createTrekPackageSchema }),
    async (req, res, next) => {
      try {
        ensureCanPublish(req, req.body.status);
        const created = await createTrekPackage(req.body, {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendCreated(res, created);
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id',
    requirePermission('packages:update'),
    validate({ params: trekIdParamSchema, body: updateTrekPackageSchema }),
    async (req, res, next) => {
      try {
        ensureCanPublish(req, req.body.status);
        const updated = await updateTrekPackage(String(req.params.id), req.body, {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id/status',
    requirePermission('packages:update'),
    validate({ params: trekIdParamSchema, body: updateTrekStatusSchema }),
    async (req, res, next) => {
      try {
        ensureCanPublish(req, req.body.status);
        const updated = await updateTrekStatus(
          String(req.params.id),
          req.body.status,
          req.body.scheduledAt,
          {
            actorId: req.auth!.user.id,
            ipAddress: req.ip,
            userAgent: req.header('User-Agent'),
          }
        );
        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/:id',
    requirePermission('packages:delete'),
    validate({ params: trekIdParamSchema }),
    async (req, res, next) => {
      try {
        await softDeleteTrekPackage(String(req.params.id), {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        sendNoContent(res);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
