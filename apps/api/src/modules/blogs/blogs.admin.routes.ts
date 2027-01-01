import { PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { ConflictError, ForbiddenError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import { toSlug } from '../../utils/slug';
import {
  removeCmsGeneratedHtmlIfExists,
  syncEntityHtmlIfSafe,
} from '../html-renderer/html-renderer.service';
import {
  createBlogPost,
  getAdminBlogById,
  listAdminBlogs,
  softDeleteBlogPost,
  updateBlogPost,
  updateBlogStatus,
} from './blogs.service';
import {
  adminBlogsQuerySchema,
  blogIdParamSchema,
  createBlogPostSchema,
  createCategorySchema,
  createTagSchema,
  updateBlogPostSchema,
  updateBlogStatusSchema,
} from './blogs.validator';

function ensureCanPublishBlog(req: Express.Request, targetStatus?: PublicationStatus) {
  if (targetStatus === PublicationStatus.PUBLISHED || targetStatus === PublicationStatus.SCHEDULED) {
    const auth = (req as any).auth;
    if (!auth.user.roles.includes('super_admin') && !auth.user.permissions.has('blogs:publish')) {
      throw new ForbiddenError('Publishing blogs requires blogs:publish permission', 'INSUFFICIENT_PERMISSIONS');
    }
  }
}

function resolveBlogRelativePath(post: { slug: string; contentJson?: unknown }): string {
  const json =
    post.contentJson && typeof post.contentJson === 'object' && !Array.isArray(post.contentJson)
      ? (post.contentJson as Record<string, unknown>)
      : null;
  const dir = json?.postType === 'news' ? 'news' : 'blog';
  return `${dir}/${post.slug}.html`;
}

export function createAdminBlogsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('blogs:read'), validate({ query: adminBlogsQuerySchema }), async (req, res, next) => {
    try {
      const result = await listAdminBlogs(req.query as any);
      sendSuccess(res, result.data, 200, result.meta);
    } catch (err) {
      next(err);
    }
  });

  router.get('/categories', requirePermission('blogs:read'), async (_req, res, next) => {
    try {
      const categories = await prisma.blogCategory.findMany({ orderBy: { displayOrder: 'asc' } });
      sendSuccess(res, categories);
    } catch (err) {
      next(err);
    }
  });

  router.post('/categories', requirePermission('blogs:create'), validate({ body: createCategorySchema }), async (req, res, next) => {
    try {
      const slug = req.body.slug || toSlug(req.body.name);
      const exists = await prisma.blogCategory.findUnique({ where: { slug } });
      if (exists) throw new ConflictError(`Category slug '${slug}' already exists`, 'SLUG_EXISTS');
      const created = await prisma.blogCategory.create({
        data: { name: req.body.name, slug, description: req.body.description ?? null },
      });
      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.get('/tags', requirePermission('blogs:read'), async (_req, res, next) => {
    try {
      const tags = await prisma.blogTag.findMany({ orderBy: { name: 'asc' } });
      sendSuccess(res, tags);
    } catch (err) {
      next(err);
    }
  });

  router.post('/tags', requirePermission('blogs:create'), validate({ body: createTagSchema }), async (req, res, next) => {
    try {
      const slug = req.body.slug || toSlug(req.body.name);
      const exists = await prisma.blogTag.findUnique({ where: { slug } });
      if (exists) throw new ConflictError(`Tag slug '${slug}' already exists`, 'SLUG_EXISTS');
      const created = await prisma.blogTag.create({ data: { name: req.body.name, slug } });
      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requirePermission('blogs:create'), validate({ body: createBlogPostSchema }), async (req, res, next) => {
    try {
      ensureCanPublishBlog(req, req.body.status);
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const created = await createBlogPost(req.body, actor);
      const frontendSync = await syncEntityHtmlIfSafe('blog', created.id, created.slug, created.status, actor, {
        relativePathOverride: resolveBlogRelativePath(created),
      });
      sendCreated(res, { ...created, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', requirePermission('blogs:read'), validate({ params: blogIdParamSchema }), async (req, res, next) => {
    try {
      const post = await getAdminBlogById(String(req.params.id));
      sendSuccess(res, post);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', requirePermission('blogs:update'), validate({ params: blogIdParamSchema, body: updateBlogPostSchema }), async (req, res, next) => {
    try {
      ensureCanPublishBlog(req, req.body.status);
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const previous = await getAdminBlogById(String(req.params.id)).catch(() => null);
      const updated = await updateBlogPost(String(req.params.id), req.body, actor);
      const prevRel = previous ? resolveBlogRelativePath(previous) : null;
      const nextRel = resolveBlogRelativePath(updated);
      if (previous && prevRel && prevRel !== nextRel) {
        await removeCmsGeneratedHtmlIfExists('blog', previous.slug, { relativePathOverride: prevRel });
      }
      const frontendSync = await syncEntityHtmlIfSafe('blog', updated.id, updated.slug, updated.status, actor, {
        relativePathOverride: nextRel,
      });
      sendSuccess(res, { ...updated, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id/status', requirePermission('blogs:update'), validate({ params: blogIdParamSchema, body: updateBlogStatusSchema }), async (req, res, next) => {
    try {
      ensureCanPublishBlog(req, req.body.status);
      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const updated = await updateBlogStatus(String(req.params.id), req.body.status, req.body.scheduledAt, actor);
      const frontendSync = await syncEntityHtmlIfSafe('blog', updated.id, updated.slug, updated.status, actor, {
        relativePathOverride: resolveBlogRelativePath(updated),
      });
      sendSuccess(res, { ...updated, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requirePermission('blogs:delete'), validate({ params: blogIdParamSchema }), async (req, res, next) => {
    try {
      const previous = await getAdminBlogById(String(req.params.id)).catch(() => null);
      await softDeleteBlogPost(String(req.params.id), {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });
      if (previous) {
        await removeCmsGeneratedHtmlIfExists('blog', previous.slug, {
          relativePathOverride: resolveBlogRelativePath(previous),
        });
      }
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
