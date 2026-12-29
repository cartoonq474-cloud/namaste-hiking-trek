import { PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { validate } from '../../middleware/validate';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';
import { sendSuccess } from '../../utils/response';
import { publicFaqsQuerySchema, publicTestimonialsQuerySchema } from './faqs-testimonials.validator';

export function createPublicFaqsRouter(): Router {
  const router = Router();

  router.get('/', validate({ query: publicFaqsQuerySchema }), async (req, res, next) => {
    try {
      const { category, packageSlug, scope, featured } = req.query as any;
      const where: any = {
        status: PublicationStatus.PUBLISHED,
        deletedAt: null,
        ...(category ? { category } : {}),
        ...(featured !== undefined ? { isFeatured: featured } : {}),
        ...(scope === 'global'
          ? { trekkingPackageId: null, tourPackageId: null }
          : scope === 'package'
            ? { OR: [{ trekkingPackageId: { not: null } }, { tourPackageId: { not: null } }] }
            : {}),
        ...(packageSlug
          ? {
              OR: [
                { trekkingPackage: { slug: packageSlug } },
                { tourPackage: { slug: packageSlug } },
              ],
            }
          : {}),
      };

      const faqs = await prisma.faq.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
      sendSuccess(res, faqs);
    } catch (err) {
      next(err);
    }
  });

  return router;
}

export function createPublicTestimonialsRouter(): Router {
  const router = Router();

  router.get('/', validate({ query: publicTestimonialsQuerySchema }), async (req, res, next) => {
    try {
      const { page, limit, packageSlug, sourcePlatform, minRating, featured } = req.query as any;
      const { skip, take } = getPaginationOffsets(page, limit);
      const where: any = {
        status: PublicationStatus.PUBLISHED,
        deletedAt: null,
        ...(featured !== undefined ? { isFeatured: featured } : {}),
        ...(sourcePlatform ? { sourcePlatform: { equals: sourcePlatform, mode: 'insensitive' } } : {}),
        ...(minRating !== undefined ? { rating: { gte: Number(minRating) } } : {}),
        ...(packageSlug
          ? {
              OR: [
                { trekkingPackage: { slug: packageSlug } },
                { tourPackage: { slug: packageSlug } },
              ],
            }
          : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.testimonial.findMany({
          where,
          skip,
          take,
          orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { reviewedAt: 'desc' }],
          include: {
            authorAvatar: { select: { secureUrl: true, altText: true } },
            trekkingPackage: { select: { title: true, slug: true, region: { select: { slug: true, name: true } } } },
            tourPackage: { select: { title: true, slug: true } },
          },
        }),
        prisma.testimonial.count({ where }),
      ]);

      sendSuccess(res, rows, 200, buildPaginationMeta(page, limit, total));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
