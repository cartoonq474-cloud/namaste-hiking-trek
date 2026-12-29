import { PublicationStatus, SeoEntityType } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { validate } from '../../middleware/validate';
import { NotFoundError } from '../../utils/httpError';
import { sendSuccess } from '../../utils/response';
import { pageSlugParamSchema } from './pages.validator';

export function createPublicPagesRouter(): Router {
  const router = Router();

  async function servePublishedPageBySlug(slug: string, res: any) {
    const page = await prisma.page.findFirst({
      where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
      include: {
        sections: {
          where: { isVisible: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
    if (!page) {
      throw new NotFoundError(`Published page '${slug}' not found`, 'PAGE_NOT_FOUND');
    }
    const seo = await prisma.seoMetadata.findUnique({
      where: { entityType_entityId: { entityType: SeoEntityType.PAGE, entityId: page.id } },
    });
    sendSuccess(res, { ...page, seo });
  }

  router.get('/team/:slug', validate({ params: pageSlugParamSchema }), async (req, res, next) => {
    try {
      await servePublishedPageBySlug(`team/${String(req.params.slug)}`, res);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:slug', validate({ params: pageSlugParamSchema }), async (req, res, next) => {
    try {
      await servePublishedPageBySlug(String(req.params.slug), res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
