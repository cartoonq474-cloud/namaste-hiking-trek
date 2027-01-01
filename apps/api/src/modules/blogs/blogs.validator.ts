import { PublicationStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';
import { isValidSlug } from '../../utils/slug';

export const publicBlogsQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().max(120).optional(),
  tag: z.string().trim().max(80).optional(),
  postType: z.enum(['blog', 'news', 'all']).optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const adminBlogsQuerySchema = publicBlogsQuerySchema.extend({
  status: z.nativeEnum(PublicationStatus).optional(),
});

export const blogIdParamSchema = z.object({ id: z.string().uuid() });
export const blogSlugParamSchema = z.object({ slug: z.string().trim().min(1).max(160) });

const seoInputSchema = z.object({
  metaTitle: z.string().trim().max(255).nullable().optional(),
  metaDescription: z.string().trim().max(500).nullable().optional(),
  canonicalUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https?:\/\//i.test(v), 'Canonical URL must start with http:// or https://')
    .nullable()
    .optional(),
  robotsDirective: z.string().trim().max(120).nullable().optional(),
  ogTitle: z.string().trim().max(255).nullable().optional(),
  ogDescription: z.string().trim().max(500).nullable().optional(),
  ogImageId: z.string().uuid().nullable().optional(),
  includeInSitemap: z.boolean().optional(),
});

export const createBlogPostSchema = z.object({
  title: z.string().trim().min(3).max(255),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .refine(isValidSlug, 'Slug must be lowercase letters, numbers, and hyphens')
    .optional(),
  excerpt: z.string().trim().max(1500).nullable().optional(),
  contentJson: z.record(z.any()).optional().default({ type: 'doc', content: [] }),
  contentHtml: z.string().min(10).max(400000).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  featuredImageId: z.string().uuid().nullable().optional(),
  tagIds: z.array(z.string().uuid()).optional(),
  relatedPostIds: z.array(z.string().uuid()).optional(),
  galleryImageIds: z.array(z.string().uuid()).optional(),
  isFeatured: z.boolean().optional().default(false),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.DRAFT),
  scheduledAt: z.string().datetime().nullable().optional(),
  seo: seoInputSchema.optional(),
});

export const updateBlogPostSchema = createBlogPostSchema.partial();

export const updateBlogStatusSchema = z.object({
  status: z.nativeEnum(PublicationStatus),
  scheduledAt: z.string().datetime().nullable().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).refine(isValidSlug).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
});

export const createTagSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).refine(isValidSlug).optional(),
});
