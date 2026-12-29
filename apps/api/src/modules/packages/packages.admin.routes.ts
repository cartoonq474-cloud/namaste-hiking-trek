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
  bulkUpdateTrekStatus,
  createTrekPackage,
  duplicateTrekPackage,
  getAdminTrekById,
  getTrekReadiness,
  listAdminTreks,
  softDeleteTrekPackage,
  updateTrekPackage,
  updateTrekStatus,
} from './packages.service';
import {
  adminTreksQuerySchema,
  bulkTrekStatusSchema,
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

  router.post(
    '/bulk-status',
    requirePermission('packages:update'),
    validate({ body: bulkTrekStatusSchema }),
    async (req, res, next) => {
      try {
        if (req.body.status === 'PUBLISHED') {
          ensureCanPublish(req, PublicationStatus.PUBLISHED);
        }
        if (req.body.status === 'ARCHIVED') {
          const auth = req.auth!.user;
          if (!auth.roles.includes('super_admin') && !auth.permissions.has('packages:delete')) {
            throw new ForbiddenError('Archiving packages requires packages:delete permission', 'INSUFFICIENT_PERMISSIONS');
          }
        }
        const result = await bulkUpdateTrekStatus(req.body.ids, req.body.status, {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        let syncedCount = 0;
        let preservedCount = 0;
        for (const id of req.body.ids as string[]) {
          try {
            const trek = await getAdminTrekById(id);
            const sync = await syncEntityHtmlIfSafe('trek', trek.id, trek.slug, req.body.status, actor);
            if (sync.written || sync.removed) syncedCount += 1;
            else if (sync.reason === 'existing_custom_html') preservedCount += 1;
          } catch {
            // Best-effort static sync; DB update already succeeded
          }
        }
        sendSuccess(res, { ...result, frontendSync: { syncedCount, preservedCount } });
      } catch (err) {
        next(err);
      }
    }
  );

  router.get(
    '/:id/readiness',
    requirePermission('packages:read'),
    validate({ params: trekIdParamSchema }),
    async (req, res, next) => {
      try {
        const result = await getTrekReadiness(String(req.params.id));
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/duplicate',
    requirePermission('packages:create'),
    validate({ params: trekIdParamSchema }),
    async (req, res, next) => {
      try {
        const created = await duplicateTrekPackage(String(req.params.id), {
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
        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        const created = await createTrekPackage(req.body, actor);
        const frontendSync = await syncEntityHtmlIfSafe('trek', created.id, created.slug, created.status, actor);
        sendCreated(res, { ...created, frontendSync });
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
        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        const previous = await getAdminTrekById(String(req.params.id)).catch(() => null);
        const updated = await updateTrekPackage(String(req.params.id), req.body, actor);
        if (previous && previous.slug !== updated.slug) {
          await removeCmsGeneratedHtmlIfExists('trek', previous.slug);
        }
        const frontendSync = await syncEntityHtmlIfSafe('trek', updated.id, updated.slug, updated.status, actor);
        sendSuccess(res, { ...updated, frontendSync });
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
        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        const updated = await updateTrekStatus(
          String(req.params.id),
          req.body.status,
          req.body.scheduledAt,
          actor
        );
        const frontendSync = await syncEntityHtmlIfSafe('trek', updated.id, updated.slug, updated.status, actor);
        sendSuccess(res, { ...updated, frontendSync });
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
        const previous = await getAdminTrekById(String(req.params.id)).catch(() => null);
        await softDeleteTrekPackage(String(req.params.id), {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });
        if (previous) {
          await removeCmsGeneratedHtmlIfExists('trek', previous.slug);
        }
        sendNoContent(res);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
