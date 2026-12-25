import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { sendSuccess } from '../../utils/response';
import { getPublicTrekBySlug, listPublicTreks } from './packages.service';
import { publicTreksQuerySchema, trekSlugParamSchema } from './packages.validator';

export function createPublicTreksRouter(): Router {
  const router = Router();

  router.get('/', validate({ query: publicTreksQuerySchema }), async (req, res, next) => {
    try {
      const result = await listPublicTreks(req.query as any);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:slug', validate({ params: trekSlugParamSchema }), async (req, res, next) => {
    try {
      const trek = await getPublicTrekBySlug(String(req.params.slug));
      sendSuccess(res, trek);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
