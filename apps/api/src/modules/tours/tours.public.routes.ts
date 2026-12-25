import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { sendSuccess } from '../../utils/response';
import { getPublicTourBySlug, listPublicTours } from './tours.service';
import { publicToursQuerySchema, tourSlugParamSchema } from './tours.validator';

export function createPublicToursRouter(): Router {
  const router = Router();

  router.get('/', validate({ query: publicToursQuerySchema }), async (req, res, next) => {
    try {
      const result = await listPublicTours(req.query as any);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:slug', validate({ params: tourSlugParamSchema }), async (req, res, next) => {
    try {
      const tour = await getPublicTourBySlug(String(req.params.slug));
      sendSuccess(res, tour);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
