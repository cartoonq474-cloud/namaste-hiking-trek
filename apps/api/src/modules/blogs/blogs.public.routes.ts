import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { sendSuccess } from '../../utils/response';
import { getPublicBlogBySlug, listPublicBlogs } from './blogs.service';
import { blogSlugParamSchema, publicBlogsQuerySchema } from './blogs.validator';

export function createPublicBlogsRouter(options?: { defaultPostType?: 'blog' | 'news' }): Router {
  const router = Router();

  router.get('/', validate({ query: publicBlogsQuerySchema }), async (req, res, next) => {
    try {
      const query = req.query as any;
      const result = await listPublicBlogs({
        ...query,
        postType: query.postType || options?.defaultPostType,
      });
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:slug', validate({ params: blogSlugParamSchema }), async (req, res, next) => {
    try {
      const post = await getPublicBlogBySlug(String(req.params.slug), options?.defaultPostType);
      sendSuccess(res, post);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
