import { PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { ForbiddenError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  createTourPackage,
  getAdminTourById,
  listAdminTours,
  softDeleteTourPackage,
  updateTourPackage,
  updateTourStatus,
} from './tours.service';
import {
  adminToursQuerySchema,
  createTourPackageSchema,
  tourIdParamSchema,
  updateTourPackageSchema,
  updateTourStatusSchema,
} from './tours.validator';

function ensureCanPublishTour(req: Express.Request, targetStatus?: PublicationStatus) {
  if (targetStatus === PublicationStatus.PUBLISHED || targetStatus === PublicationStatus.SCHEDULED) {
    const auth = (req as any).auth;
    if (!auth.user.roles.includes('super_admin') && !auth.user.permissions.has('tours:publish')) {
      throw new ForbiddenError('Publishing or scheduling tours requires tours:publish permission', 'INSUFFICIENT_PERMISSIONS');
    }
  }
}

export function createAdminToursRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('tours:read'), validate({ query: adminToursQuerySchema }), async (req, res, next) => {
    try {
      const result = await listAdminTours(req.query as any);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', requirePermission('tours:read'), validate({ params: tourIdParamSchema }), async (req, res, next) => {
    try {
      const tour = await getAdminTourById(String(req.params.id));
      sendSuccess(res, tour);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requirePermission('tours:create'), validate({ body: createTourPackageSchema }), async (req, res, next) => {
    try {
      ensureCanPublishTour(req, req.body.status);
      const created = await createTourPackage(req.body, {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', requirePermission('tours:update'), validate({ params: tourIdParamSchema, body: updateTourPackageSchema }), async (req, res, next) => {
    try {
      ensureCanPublishTour(req, req.body.status);
      const updated = await updateTourPackage(String(req.params.id), req.body, {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendSuccess(res, updated);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/status', requirePermission('tours:update'), validate({ params: tourIdParamSchema, body: updateTourStatusSchema }), async (req, res, next) => {
    try {
      ensureCanPublishTour(req, req.body.status);
      const updated = await updateTourStatus(String(req.params.id), req.body.status, req.body.scheduledAt, {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendSuccess(res, updated);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requirePermission('tours:delete'), validate({ params: tourIdParamSchema }), async (req, res, next) => {
    try {
      await softDeleteTourPackage(String(req.params.id), {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
