import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { sendSuccess } from '../../utils/response';
import { getPublicDestinationBySlug, listPublicDestinations } from './destinations.service';
import { destinationsQuerySchema, slugParamSchema } from './destinations.validator';

export function createPublicDestinationsRouter(): Router {
  const router = Router();

  router.get('/', validate({ query: destinationsQuerySchema }), async (req, res, next) => {
    try {
      const result = await listPublicDestinations(req.query as any);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:slug', validate({ params: slugParamSchema }), async (req, res, next) => {
    try {
      const item = await getPublicDestinationBySlug(String(req.params.slug));
      sendSuccess(res, item);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
