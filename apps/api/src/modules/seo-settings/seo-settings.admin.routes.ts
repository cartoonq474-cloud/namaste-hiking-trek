import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ConflictError, NotFoundError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  createRedirectSchema,
  idParamSchema,
  seoEntityParamSchema,
  settingKeyParamSchema,
  updateRedirectSchema,
  upsertSeoSchema,
  upsertSettingSchema,
} from './seo-settings.validator';

export function createAdminSeoRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('seo:read'), async (_req, res, next) => {
    try {
      const records = await prisma.seoMetadata.findMany({
        orderBy: { updatedAt: 'desc' },
        take: 100,
      });
      sendSuccess(res, records);
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/:entityType/:entityId',
    requirePermission('seo:manage'),
    validate({ params: seoEntityParamSchema, body: upsertSeoSchema }),
    async (req, res, next) => {
      try {
        const entityType = req.params.entityType as any;
        const entityId = String(req.params.entityId);
        const data = {
          ...req.body,
          ...(req.body.sitemapPriority !== undefined
            ? { sitemapPriority: new Prisma.Decimal(req.body.sitemapPriority.toFixed(1)) }
            : {}),
        };

        const saved = await prisma.seoMetadata.upsert({
          where: { entityType_entityId: { entityType, entityId } },
          update: data,
          create: { entityType, entityId, ...data },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.upsert',
          entityType: String(entityType),
          entityId,
          summary: `Updated SEO metadata for ${entityType} (${entityId})`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, saved);
      } catch (err) {
        next(err);
      }
    }
  );

  router.get('/redirects', requirePermission('seo:read'), async (_req, res, next) => {
    try {
      const redirects = await prisma.redirect.findMany({ orderBy: { sourcePath: 'asc' } });
      sendSuccess(res, redirects);
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/redirects',
    requirePermission('seo:manage'),
    validate({ body: createRedirectSchema }),
    async (req, res, next) => {
      try {
        const existing = await prisma.redirect.findUnique({
          where: { sourcePath: req.body.sourcePath },
        });
        if (existing) {
          throw new ConflictError(`Redirect for '${req.body.sourcePath}' already exists`, 'REDIRECT_EXISTS');
        }

        const created = await prisma.redirect.create({
          data: {
            ...req.body,
            createdById: req.auth!.user.id,
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.create_redirect',
          entityType: 'redirect',
          entityId: created.id,
          summary: `Created ${created.redirectType} redirect ${created.sourcePath} -> ${created.destinationPath}`,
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
    '/redirects/:id',
    requirePermission('seo:manage'),
    validate({ params: idParamSchema, body: updateRedirectSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.redirect.findUnique({ where: { id } });
        if (!existing) throw new NotFoundError('Redirect not found', 'REDIRECT_NOT_FOUND');

        if (req.body.sourcePath && req.body.sourcePath !== existing.sourcePath) {
          const conflict = await prisma.redirect.findUnique({ where: { sourcePath: req.body.sourcePath } });
          if (conflict) throw new ConflictError(`Redirect for '${req.body.sourcePath}' already exists`, 'REDIRECT_EXISTS');
        }

        const nextSource = req.body.sourcePath ?? existing.sourcePath;
        const nextDest = req.body.destinationPath ?? existing.destinationPath;
        if (nextSource === nextDest) {
          throw new ConflictError('Redirect sourcePath and destinationPath cannot be identical', 'REDIRECT_LOOP');
        }

        const updated = await prisma.redirect.update({
          where: { id },
          data: req.body,
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.update_redirect',
          entityType: 'redirect',
          entityId: id,
          summary: `Updated redirect ${updated.sourcePath} -> ${updated.destinationPath}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/redirects/:id',
    requirePermission('seo:manage'),
    validate({ params: idParamSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.redirect.findUnique({ where: { id } });
        if (!existing) throw new NotFoundError('Redirect not found', 'REDIRECT_NOT_FOUND');
        await prisma.redirect.delete({ where: { id } });
        sendNoContent(res);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}

export function createAdminSettingsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('settings:read'), async (_req, res, next) => {
    try {
      const settings = await prisma.siteSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
      sendSuccess(res, settings);
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/:key',
    requirePermission('settings:manage'),
    validate({ params: settingKeyParamSchema, body: upsertSettingSchema }),
    async (req, res, next) => {
      try {
        const key = String(req.params.key);
        const saved = await prisma.siteSetting.upsert({
          where: { key },
          update: {
            valueJson: req.body.valueJson,
            group: req.body.group,
            isPublic: req.body.isPublic,
            updatedById: req.auth!.user.id,
          },
          create: {
            key,
            valueJson: req.body.valueJson,
            group: req.body.group,
            isPublic: req.body.isPublic,
            updatedById: req.auth!.user.id,
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'settings.upsert',
          entityType: 'site_setting',
          entityId: saved.id,
          summary: `Updated site setting "${key}"`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, saved);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
