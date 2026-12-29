import { Router } from 'express';
import { renderLiveHtmlByPath } from './html-renderer.service';

export function createLiveHtmlRouter(): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const rawPath = typeof req.query.path === 'string' ? req.query.path : '/';
      const result = await renderLiveHtmlByPath(rawPath);
      if (!result) {
        res.status(404).json({
          success: false,
          error: {
            code: 'LIVE_PAGE_NOT_FOUND',
            message: `No published CMS page found for path '${rawPath}'`,
          },
        });
        return;
      }

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=60');
      res.setHeader('X-NHT-CMS-Entity', `${result.entityType}:${result.slug}`);
      res.setHeader('Last-Modified', result.updatedAt.toUTCString());
      res.status(200).send(result.html);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
