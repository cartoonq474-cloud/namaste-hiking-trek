import { PublicationStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';
import { isValidSlug } from '../../utils/slug';

export const destinationsQuerySchema = paginationQuerySchema.extend({
  region: z.string().trim().max(160).optional(),
  status: z.nativeEnum(PublicationStatus).optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const idParamSchema = z.object({ id: z.string().uuid() });
export const slugParamSchema = z.object({ slug: z.string().trim().min(1).max(160) });

export const createRegionSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .refine(isValidSlug, 'Slug must be lowercase letters, numbers, and hyphens')
    .optional(),
  shortDescription: z.string().trim().max(2000).nullable().optional(),
  description: z.string().trim().max(30000).nullable().optional(),
  featuredImageId: z.string().uuid().nullable().optional(),
  displayOrder: z.number().int().min(0).optional().default(0),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.DRAFT),
});

export const updateRegionSchema = createRegionSchema.partial();

export const createDestinationSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .refine(isValidSlug, 'Slug must be lowercase letters, numbers, and hyphens')
    .optional(),
  regionId: z.string().uuid().nullable().optional(),
  country: z.string().trim().min(2).max(100).optional().default('Nepal'),
  shortDescription: z.string().trim().max(2000).nullable().optional(),
  description: z.string().trim().max(30000).nullable().optional(),
  altitudeMaxM: z.number().int().min(0).max(9000).nullable().optional(),
  bestSeason: z.string().trim().max(160).nullable().optional(),
  featuredImageId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).optional().default(0),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.DRAFT),
  trekkingPackageIds: z.array(z.string().uuid()).optional(),
  tourPackageIds: z.array(z.string().uuid()).optional(),
});

export const updateDestinationSchema = createDestinationSchema.partial();

export const updateStatusSchema = z.object({
  status: z.nativeEnum(PublicationStatus),
});
