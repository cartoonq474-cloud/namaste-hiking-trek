import { PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, NotFoundError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  bulkFaqActionSchema,
  bulkTestimonialActionSchema,
  createFaqSchema,
  createTestimonialSchema,
  idParamSchema,
  updateFaqSchema,
  updateTestimonialSchema,
} from './faqs-testimonials.validator';

const FAQ_ADMIN_INCLUDE = {
  trekkingPackage: { select: { id: true, title: true, slug: true } },
  tourPackage: { select: { id: true, title: true, slug: true } },
} as const;

const TESTIMONIAL_ADMIN_INCLUDE = {
  authorAvatar: { select: { id: true, secureUrl: true, title: true, altText: true } },
  trekkingPackage: { select: { id: true, title: true, slug: true } },
  tourPackage: { select: { id: true, title: true, slug: true } },
} as const;

export function createAdminFaqsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf, requirePermission('faqs:manage'));

  router.get('/', async (_req, res, next) => {
    try {
      const rows = await prisma.faq.findMany({
        where: { deletedAt: null },
        include: FAQ_ADMIN_INCLUDE,
        orderBy: [{ sortOrder: 'asc' }, { category: 'asc' }, { createdAt: 'desc' }],
      });
      sendSuccess(res, rows);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate({ body: createFaqSchema }), async (req, res, next) => {
    try {
      const created = await prisma.faq.create({
        data: req.body,
        include: FAQ_ADMIN_INCLUDE,
      });
      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'faqs.create',
        entityType: 'faq',
        entityId: created.id,
        summary: `Created FAQ "${created.question.slice(0, 80)}"`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/bulk', validate({ body: bulkFaqActionSchema }), async (req, res, next) => {
    try {
      const { ids, action, category } = req.body as {
        ids: string[];
        action: 'publish' | 'draft' | 'archive' | 'feature' | 'unfeature' | 'delete' | 'set_category';
        category?: string;
      };
      if (action === 'set_category' && !category) {
        throw new BadRequestError('Category is required for set_category action', 'VALIDATION_ERROR');
      }

      const dataMap: Record<string, Record<string, unknown>> = {
        publish: { status: PublicationStatus.PUBLISHED },
        draft: { status: PublicationStatus.DRAFT },
        archive: { status: PublicationStatus.ARCHIVED },
        feature: { isFeatured: true },
        unfeature: { isFeatured: false },
        delete: { deletedAt: new Date() },
        set_category: { category },
      };

      const result = await prisma.faq.updateMany({
        where: { id: { in: ids }, deletedAt: null },
        data: dataMap[action],
      });

      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: `faqs.bulk_${action}`,
        entityType: 'faq',
        summary: `Bulk ${action} on ${result.count} FAQ(s)`,
        metadata: { count: result.count, action, ...(category ? { category } : {}) },
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });

      sendSuccess(res, { count: result.count, action });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', validate({ params: idParamSchema, body: updateFaqSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.faq.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('FAQ not found', 'FAQ_NOT_FOUND');
      const updated = await prisma.faq.update({
        where: { id },
        data: req.body,
        include: FAQ_ADMIN_INCLUDE,
      });
      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'faqs.update',
        entityType: 'faq',
        entityId: updated.id,
        summary: `Updated FAQ "${updated.question.slice(0, 80)}"`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendSuccess(res, updated);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', validate({ params: idParamSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.faq.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('FAQ not found', 'FAQ_NOT_FOUND');
      await prisma.faq.update({ where: { id }, data: { deletedAt: new Date() } });
      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'faqs.delete',
        entityType: 'faq',
        entityId: existing.id,
        summary: `Deleted FAQ "${existing.question.slice(0, 80)}"`,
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

export function createAdminTestimonialsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf, requirePermission('testimonials:manage'));

  router.get('/', async (_req, res, next) => {
    try {
      const rows = await prisma.testimonial.findMany({
        where: { deletedAt: null },
        include: TESTIMONIAL_ADMIN_INCLUDE,
        orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { reviewedAt: 'desc' }, { createdAt: 'desc' }],
      });
      sendSuccess(res, rows);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate({ body: createTestimonialSchema }), async (req, res, next) => {
    try {
      const created = await prisma.testimonial.create({
        data: {
          ...req.body,
          reviewedAt: req.body.reviewedAt ? new Date(req.body.reviewedAt) : new Date(),
        },
        include: TESTIMONIAL_ADMIN_INCLUDE,
      });
      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'testimonials.create',
        entityType: 'testimonial',
        entityId: created.id,
        summary: `Created testimonial from ${created.authorName}`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/bulk', validate({ body: bulkTestimonialActionSchema }), async (req, res, next) => {
    try {
      const { ids, action } = req.body as {
        ids: string[];
        action: 'publish' | 'draft' | 'archive' | 'feature' | 'unfeature' | 'delete';
      };

      const dataMap: Record<string, Record<string, unknown>> = {
        publish: { status: PublicationStatus.PUBLISHED },
        draft: { status: PublicationStatus.DRAFT },
        archive: { status: PublicationStatus.ARCHIVED },
        feature: { isFeatured: true },
        unfeature: { isFeatured: false },
        delete: { deletedAt: new Date() },
      };

      const result = await prisma.testimonial.updateMany({
        where: { id: { in: ids }, deletedAt: null },
        data: dataMap[action],
      });

      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: `testimonials.bulk_${action}`,
        entityType: 'testimonial',
        summary: `Bulk ${action} on ${result.count} testimonial(s)`,
        metadata: { count: result.count, action },
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });

      sendSuccess(res, { count: result.count, action });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', validate({ params: idParamSchema, body: updateTestimonialSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.testimonial.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('Testimonial not found', 'TESTIMONIAL_NOT_FOUND');
      const data: Record<string, unknown> = { ...req.body };
      if ('reviewedAt' in req.body) {
        data.reviewedAt = req.body.reviewedAt ? new Date(req.body.reviewedAt) : null;
      }
      const updated = await prisma.testimonial.update({
        where: { id },
        data,
        include: TESTIMONIAL_ADMIN_INCLUDE,
      });
      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'testimonials.update',
        entityType: 'testimonial',
        entityId: updated.id,
        summary: `Updated testimonial from ${updated.authorName}`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      sendSuccess(res, updated);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', validate({ params: idParamSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.testimonial.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('Testimonial not found', 'TESTIMONIAL_NOT_FOUND');
      await prisma.testimonial.update({ where: { id }, data: { deletedAt: new Date() } });
      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'testimonials.delete',
        entityType: 'testimonial',
        entityId: existing.id,
        summary: `Deleted testimonial from ${existing.authorName}`,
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
