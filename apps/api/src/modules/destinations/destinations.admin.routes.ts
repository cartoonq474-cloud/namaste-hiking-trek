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
  createDestination,
  createRegion,
  getAdminDestinationById,
  getAdminRegionById,
  listAdminDestinations,
  listAdminRegions,
  softDeleteDestination,
  softDeleteRegion,
  updateDestination,
  updateDestinationStatus,
  updateRegion,
} from './destinations.service';
import {
  createDestinationSchema,
  createRegionSchema,
  destinationsQuerySchema,
  idParamSchema,
  updateDestinationSchema,
  updateRegionSchema,
  updateStatusSchema,
} from './destinations.validator';

function ensureCanPublish(req: Express.Request, targetStatus?: PublicationStatus) {
  if (targetStatus === PublicationStatus.PUBLISHED || targetStatus === PublicationStatus.SCHEDULED) {
    const auth = (req as any).auth;
    if (!auth.user.roles.includes('super_admin') && !auth.user.permissions.has('destinations:publish')) {
      throw new ForbiddenError('Publishing destinations requires destinations:publish permission', 'INSUFFICIENT_PERMISSIONS');
    }
  }
}

export function createAdminDestinationsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('destinations:read'), validate({ query: destinationsQuerySchema }), async (req, res, next) => {
    try {
      const result = await listAdminDestinations(req.query as any);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requirePermission('destinations:create'), validate({ body: createDestinationSchema }), async (req, res, next) => {
    try {
      ensureCanPublish(req, req.body.status);
      const created = await createDestination(req.body, {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', requirePermission('destinations:read'), validate({ params: idParamSchema }), async (req, res, next) => {
    try {
      const dest = await getAdminDestinationById(String(req.params.id));
      sendSuccess(res, dest);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', requirePermission('destinations:update'), validate({ params: idParamSchema, body: updateDestinationSchema }), async (req, res, next) => {
    try {
      ensureCanPublish(req, req.body.status);
      const updated = await updateDestination(String(req.params.id), req.body, {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendSuccess(res, updated);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/status', requirePermission('destinations:update'), validate({ params: idParamSchema, body: updateStatusSchema }), async (req, res, next) => {
    try {
      ensureCanPublish(req, req.body.status);
      const updated = await updateDestinationStatus(String(req.params.id), req.body.status, {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendSuccess(res, updated);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requirePermission('destinations:delete'), validate({ params: idParamSchema }), async (req, res, next) => {
    try {
      await softDeleteDestination(String(req.params.id), {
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

export function createAdminRegionsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('destinations:read'), async (_req, res, next) => {
    try {
      const regions = await listAdminRegions();
      sendSuccess(res, regions);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requirePermission('destinations:create'), validate({ body: createRegionSchema }), async (req, res, next) => {
    try {
      ensureCanPublish(req, req.body.status);
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const created = await createRegion(req.body, actor);
      const frontendSync = await syncEntityHtmlIfSafe('region', created.id, created.slug, created.status, actor);
      sendCreated(res, { ...created, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', requirePermission('destinations:read'), validate({ params: idParamSchema }), async (req, res, next) => {
    try {
      const region = await getAdminRegionById(String(req.params.id));
      sendSuccess(res, region);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', requirePermission('destinations:update'), validate({ params: idParamSchema, body: updateRegionSchema }), async (req, res, next) => {
    try {
      ensureCanPublish(req, req.body.status);
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const previous = await getAdminRegionById(String(req.params.id)).catch(() => null);
      const updated = await updateRegion(String(req.params.id), req.body, actor);
      if (previous && previous.slug !== updated.slug) {
        await removeCmsGeneratedHtmlIfExists('region', previous.slug);
      }
      const frontendSync = await syncEntityHtmlIfSafe('region', updated.id, updated.slug, updated.status, actor);
      sendSuccess(res, { ...updated, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requirePermission('destinations:delete'), validate({ params: idParamSchema }), async (req, res, next) => {
    try {
      const previous = await getAdminRegionById(String(req.params.id)).catch(() => null);
      await softDeleteRegion(String(req.params.id), {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      if (previous) {
        await removeCmsGeneratedHtmlIfExists('region', previous.slug);
      }
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
