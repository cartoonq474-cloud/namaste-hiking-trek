import { PublicationStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';

export const publicFaqsQuerySchema = z.object({
  category: z.string().trim().max(80).optional(),
  packageSlug: z.string().trim().max(160).optional(),
  scope: z.enum(['all', 'global', 'package']).optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const publicTestimonialsQuerySchema = paginationQuerySchema.extend({
  packageSlug: z.string().trim().max(160).optional(),
  sourcePlatform: z.string().trim().max(64).optional(),
  minRating: z.coerce.number().int().min(1).max(5).optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const idParamSchema = z.object({ id: z.string().uuid() });

export const createFaqSchema = z.object({
  question: z.string().trim().min(5).max(500),
  answer: z.string().trim().min(5).max(5000),
  category: z.string().trim().min(2).max(80).default('general'),
  trekkingPackageId: z.string().uuid().nullable().optional(),
  tourPackageId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.PUBLISHED),
  sortOrder: z.number().int().min(0).optional().default(0),
});

export const updateFaqSchema = createFaqSchema.partial();

export const bulkFaqActionSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(200),
  action: z.enum(['publish', 'draft', 'archive', 'feature', 'unfeature', 'delete', 'set_category']),
  category: z.string().trim().min(2).max(80).optional(),
});

export const createTestimonialSchema = z.object({
  authorName: z.string().trim().min(2).max(160),
  authorCountry: z.string().trim().max(100).nullable().optional(),
  authorAvatarId: z.string().uuid().nullable().optional(),
  rating: z.number().int().min(1).max(5).default(5),
  title: z.string().trim().max(255).nullable().optional(),
  content: z.string().trim().min(10).max(5000),
  tripTaken: z.string().trim().max(220).nullable().optional(),
  trekkingPackageId: z.string().uuid().nullable().optional(),
  tourPackageId: z.string().uuid().nullable().optional(),
  sourcePlatform: z.string().trim().max(64).nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.DRAFT),
  sortOrder: z.number().int().min(0).optional().default(0),
  reviewedAt: z.string().datetime().nullable().optional(),
});

export const updateTestimonialSchema = createTestimonialSchema.partial();

export const bulkTestimonialActionSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(200),
  action: z.enum(['publish', 'draft', 'archive', 'feature', 'unfeature', 'delete']),
});
