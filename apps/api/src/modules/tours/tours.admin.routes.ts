import { PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { ForbiddenError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  removeCmsGeneratedHtmlIfExists,
  syncEntityHtmlIfSafe,
} from '../html-renderer/html-renderer.service';
import {
  createTourPackage,
  duplicateTourPackage,
  getAdminTourById,
  getTourReadiness,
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

  router.get('/:id/readiness', requirePermission('tours:read'), validate({ params: tourIdParamSchema }), async (req, res, next) => {
    try {
      const result = await getTourReadiness(String(req.params.id));
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/duplicate', requirePermission('tours:create'), validate({ params: tourIdParamSchema }), async (req, res, next) => {
    try {
      const created = await duplicateTourPackage(String(req.params.id), {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendCreated(res, created);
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
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const created = await createTourPackage(req.body, actor);
      const frontendSync = await syncEntityHtmlIfSafe('tour', created.id, created.slug, created.status, actor);
      sendCreated(res, { ...created, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', requirePermission('tours:update'), validate({ params: tourIdParamSchema, body: updateTourPackageSchema }), async (req, res, next) => {
    try {
      ensureCanPublishTour(req, req.body.status);
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const previous = await getAdminTourById(String(req.params.id)).catch(() => null);
      const updated = await updateTourPackage(String(req.params.id), req.body, actor);
      if (previous && previous.slug !== updated.slug) {
        await removeCmsGeneratedHtmlIfExists('tour', previous.slug);
      }
      const frontendSync = await syncEntityHtmlIfSafe('tour', updated.id, updated.slug, updated.status, actor);
      sendSuccess(res, { ...updated, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/status', requirePermission('tours:update'), validate({ params: tourIdParamSchema, body: updateTourStatusSchema }), async (req, res, next) => {
    try {
      ensureCanPublishTour(req, req.body.status);
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const updated = await updateTourStatus(String(req.params.id), req.body.status, req.body.scheduledAt, actor);
      const frontendSync = await syncEntityHtmlIfSafe('tour', updated.id, updated.slug, updated.status, actor);
      sendSuccess(res, { ...updated, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requirePermission('tours:delete'), validate({ params: tourIdParamSchema }), async (req, res, next) => {
    try {
      const previous = await getAdminTourById(String(req.params.id)).catch(() => null);
      await softDeleteTourPackage(String(req.params.id), {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      if (previous) {
        await removeCmsGeneratedHtmlIfExists('tour', previous.slug);
      }
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
