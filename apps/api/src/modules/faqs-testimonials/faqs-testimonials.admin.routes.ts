import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { NotFoundError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  createFaqSchema,
  createTestimonialSchema,
  idParamSchema,
  updateFaqSchema,
  updateTestimonialSchema,
} from './faqs-testimonials.validator';

export function createAdminFaqsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf, requirePermission('faqs:manage'));

  router.get('/', async (_req, res, next) => {
    try {
      const rows = await prisma.faq.findMany({
        where: { deletedAt: null },
        orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
      });
      sendSuccess(res, rows);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate({ body: createFaqSchema }), async (req, res, next) => {
    try {
      const created = await prisma.faq.create({ data: req.body });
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

  router.patch('/:id', validate({ params: idParamSchema, body: updateFaqSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.faq.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('FAQ not found', 'FAQ_NOT_FOUND');
      const updated = await prisma.faq.update({ where: { id }, data: req.body });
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
        orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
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

  router.patch('/:id', validate({ params: idParamSchema, body: updateTestimonialSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.testimonial.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('Testimonial not found', 'TESTIMONIAL_NOT_FOUND');
      const updated = await prisma.testimonial.update({ where: { id }, data: req.body });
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
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
