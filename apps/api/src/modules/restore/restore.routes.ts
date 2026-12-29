import { Router } from 'express';
import { z } from 'zod';
import type { PermissionCode } from '../../config/rbac-definitions';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ForbiddenError, NotFoundError } from '../../utils/httpError';
import { sendSuccess } from '../../utils/response';

const RESTORABLE_RESOURCES = [
  'packages',
  'tours',
  'regions',
  'blogs',
  'pages',
  'faqs',
  'testimonials',
  'inquiries',
  'bookings',
] as const;

type RestorableResource = (typeof RESTORABLE_RESOURCES)[number];

const RESOURCE_PERMISSION: Record<RestorableResource, PermissionCode> = {
  packages: 'packages:delete',
  tours: 'tours:delete',
  regions: 'destinations:delete',
  blogs: 'blogs:delete',
  pages: 'pages:publish',
  faqs: 'faqs:manage',
  testimonials: 'testimonials:manage',
  inquiries: 'inquiries:delete',
  bookings: 'bookings:delete',
};

const restoreParamSchema = z.object({
  resource: z.enum(RESTORABLE_RESOURCES),
  id: z.string().uuid(),
});

export function createAdminRestoreRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.post(
    '/:resource/:id',
    validate({ params: restoreParamSchema }),
    async (req, res, next) => {
      try {
        const resource = req.params.resource as RestorableResource;
        const id = String(req.params.id);
        const requiredPerm = RESOURCE_PERMISSION[resource];
        const user = req.auth!.user;

        if (!user.roles.includes('super_admin') && !user.permissions.has(requiredPerm)) {
          throw new ForbiddenError(
            `Restoring ${resource} requires ${requiredPerm} permission`,
            'INSUFFICIENT_PERMISSIONS'
          );
        }

        let label = '';
        let entityType: string = resource;

        switch (resource) {
          case 'packages': {
            const row = await prisma.trekkingPackage.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Archived trekking package not found', 'NOT_FOUND');
            await prisma.trekkingPackage.update({ where: { id }, data: { deletedAt: null } });
            label = row.title;
            entityType = 'trekking_package';
            break;
          }
          case 'tours': {
            const row = await prisma.tourPackage.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Archived tour package not found', 'NOT_FOUND');
            await prisma.tourPackage.update({ where: { id }, data: { deletedAt: null } });
            label = row.title;
            entityType = 'tour_package';
            break;
          }
          case 'regions': {
            const row = await prisma.region.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Archived region not found', 'NOT_FOUND');
            await prisma.region.update({ where: { id }, data: { deletedAt: null } });
            label = row.name;
            entityType = 'region';
            break;
          }
          case 'blogs': {
            const row = await prisma.blogPost.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Archived blog article not found', 'NOT_FOUND');
            await prisma.blogPost.update({ where: { id }, data: { deletedAt: null } });
            label = row.title;
            entityType = 'blog_post';
            break;
          }
          case 'pages': {
            const row = await prisma.page.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Archived website page not found', 'NOT_FOUND');
            await prisma.page.update({ where: { id }, data: { deletedAt: null, status: 'DRAFT' } });
            label = row.title;
            entityType = 'page';
            break;
          }
          case 'faqs': {
            const row = await prisma.faq.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Deleted FAQ not found', 'NOT_FOUND');
            await prisma.faq.update({ where: { id }, data: { deletedAt: null } });
            label = row.question.slice(0, 80);
            entityType = 'faq';
            break;
          }
          case 'testimonials': {
            const row = await prisma.testimonial.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Deleted testimonial not found', 'NOT_FOUND');
            await prisma.testimonial.update({ where: { id }, data: { deletedAt: null } });
            label = row.authorName;
            entityType = 'testimonial';
            break;
          }
          case 'inquiries': {
            const row = await prisma.inquiry.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Archived inquiry not found', 'NOT_FOUND');
            await prisma.inquiry.update({ where: { id }, data: { deletedAt: null } });
            label = row.referenceCode;
            entityType = 'inquiry';
            break;
          }
          case 'bookings': {
            const row = await prisma.bookingRequest.findFirst({ where: { id, deletedAt: { not: null } } });
            if (!row) throw new NotFoundError('Archived booking not found', 'NOT_FOUND');
            await prisma.bookingRequest.update({ where: { id }, data: { deletedAt: null } });
            label = row.referenceCode;
            entityType = 'booking_request';
            break;
          }
        }

        await recordActivityLog({
          actorId: user.id,
          action: `${resource}.restore`,
          entityType,
          entityId: id,
          summary: `Restored ${label} from archive`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, { id, resource, restored: true });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
