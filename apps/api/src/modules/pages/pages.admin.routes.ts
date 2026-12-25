import { PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ConflictError, ForbiddenError, NotFoundError } from '../../utils/httpError';
import { sendCreated, sendSuccess } from '../../utils/response';
import { toSlug } from '../../utils/slug';
import {
  createPageSchema,
  pageIdParamSchema,
  replacePageSectionsSchema,
  updatePageMetaSchema,
  updatePageStatusSchema,
} from './pages.validator';

export function createAdminPagesRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('pages:read'), async (_req, res, next) => {
    try {
      const pages = await prisma.page.findMany({
        where: { deletedAt: null },
        orderBy: { slug: 'asc' },
        include: {
          _count: { select: { sections: true } },
        },
      });
      sendSuccess(res, pages);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', requirePermission('pages:read'), validate({ params: pageIdParamSchema }), async (req, res, next) => {
    try {
      const page = await prisma.page.findFirst({
        where: { id: String(req.params.id), deletedAt: null },
        include: { sections: { orderBy: { sortOrder: 'asc' } } },
      });
      if (!page) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');
      sendSuccess(res, page);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requirePermission('pages:update'), validate({ body: createPageSchema }), async (req, res, next) => {
    try {
      const slug = req.body.slug || toSlug(req.body.title);
      const exists = await prisma.page.findUnique({ where: { slug } });
      if (exists) throw new ConflictError(`Page slug '${slug}' already exists`, 'SLUG_EXISTS');

      if (
        req.body.status === PublicationStatus.PUBLISHED &&
        !req.auth!.user.roles.includes('super_admin') &&
        !req.auth!.user.permissions.has('pages:publish')
      ) {
        throw new ForbiddenError('Publishing pages requires pages:publish permission', 'INSUFFICIENT_PERMISSIONS');
      }

      const created = await prisma.$transaction(async (tx) => {
        const page = await tx.page.create({
          data: {
            title: req.body.title,
            slug,
            templateKey: req.body.templateKey,
            status: req.body.status,
            publishedAt: req.body.status === PublicationStatus.PUBLISHED ? new Date() : null,
            updatedById: req.auth!.user.id,
          },
        });
        if (req.body.sections?.length) {
          await tx.pageSection.createMany({
            data: req.body.sections.map((s: any, idx: number) => ({
              pageId: page.id,
              sectionKey: s.sectionKey,
              blockType: s.blockType,
              heading: s.heading ?? null,
              subheading: s.subheading ?? null,
              contentJson: s.contentJson,
              sortOrder: s.sortOrder ?? idx,
              isVisible: s.isVisible ?? true,
            })),
          });
        }
        return page;
      });

      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'pages.create',
        entityType: 'page',
        entityId: created.id,
        summary: `Created static page "${created.title}" (/${created.slug})`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });

      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/:id/sections',
    requirePermission('pages:update'),
    validate({ params: pageIdParamSchema, body: replacePageSectionsSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const page = await prisma.page.findFirst({ where: { id: pageId, deletedAt: null } });
        if (!page) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

        const sections = await prisma.$transaction(async (tx) => {
          await tx.pageSection.deleteMany({ where: { pageId } });
          if (req.body.sections.length > 0) {
            await tx.pageSection.createMany({
              data: req.body.sections.map((s: any, idx: number) => ({
                pageId,
                sectionKey: s.sectionKey,
                blockType: s.blockType,
                heading: s.heading ?? null,
                subheading: s.subheading ?? null,
                contentJson: s.contentJson,
                sortOrder: s.sortOrder ?? idx,
                isVisible: s.isVisible ?? true,
              })),
            });
          }
          await tx.page.update({
            where: { id: pageId },
            data: { updatedById: req.auth!.user.id },
          });
          return tx.pageSection.findMany({ where: { pageId }, orderBy: { sortOrder: 'asc' } });
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'pages.update_sections',
          entityType: 'page',
          entityId: pageId,
          summary: `Updated ${sections.length} structured sections on page "${page.title}"`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, sections);
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id',
    requirePermission('pages:update'),
    validate({ params: pageIdParamSchema, body: updatePageMetaSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const existing = await prisma.page.findFirst({ where: { id: pageId, deletedAt: null } });
        if (!existing) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

        if (req.body.slug && req.body.slug !== existing.slug) {
          const conflict = await prisma.page.findUnique({ where: { slug: req.body.slug } });
          if (conflict) throw new ConflictError(`Page slug '${req.body.slug}' already exists`, 'SLUG_EXISTS');
        }

        const updated = await prisma.page.update({
          where: { id: pageId },
          data: {
            ...(req.body.title !== undefined ? { title: req.body.title } : {}),
            ...(req.body.slug !== undefined ? { slug: req.body.slug } : {}),
            ...(req.body.templateKey !== undefined ? { templateKey: req.body.templateKey } : {}),
            updatedById: req.auth!.user.id,
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'pages.update',
          entityType: 'page',
          entityId: pageId,
          summary: `Updated metadata for static page "${updated.title}"`,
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
    requirePermission('pages:publish'),
    validate({ params: pageIdParamSchema, body: updatePageStatusSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const existing = await prisma.page.findFirst({ where: { id: pageId, deletedAt: null } });
        if (!existing) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

        const updated = await prisma.page.update({
          where: { id: pageId },
          data: {
            status: req.body.status,
            publishedAt:
              req.body.status === PublicationStatus.PUBLISHED ? existing.publishedAt ?? new Date() : existing.publishedAt,
            updatedById: req.auth!.user.id,
          },
        });

        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
