import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { sendSuccess } from '../../utils/response';
import { listPublicDepartures } from './departures.service';
import { listPublicDeparturesQuerySchema } from './departures.validator';

export function createPublicDeparturesRouter(): Router {
  const router = Router();

  router.get('/', validate({ query: listPublicDeparturesQuerySchema }), async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store, max-age=0');
      const result = await listPublicDepartures(req.query as any);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
