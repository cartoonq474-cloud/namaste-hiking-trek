import { DifficultyLevel, PublicationStatus, TourCategory } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';
import { isValidSlug } from '../../utils/slug';
import {
  decimalMoneySchema,
  itineraryItemSchema,
  seoInputSchema,
  trekFaqItemSchema,
  trekSectionsDataSchema,
} from '../packages/packages.validator';

export const publicToursQuerySchema = paginationQuerySchema.extend({
  category: z.nativeEnum(TourCategory).optional(),
  region: z.string().trim().max(160).optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const adminToursQuerySchema = publicToursQuerySchema.extend({
  status: z.nativeEnum(PublicationStatus).optional(),
});

export const tourIdParamSchema = z.object({ id: z.string().uuid() });
export const tourSlugParamSchema = z.object({ slug: z.string().trim().min(1).max(160) });

export const createTourPackageSchema = z.object({
  title: z.string().trim().min(3).max(220),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .refine(isValidSlug, 'Slug must contain lowercase letters, numbers, and single hyphens only')
    .optional(),
  category: z.nativeEnum(TourCategory).default(TourCategory.CULTURAL),
  regionId: z.string().uuid().nullable().optional(),
  shortDescription: z.string().trim().min(10).max(2000),
  fullDescription: z.string().trim().min(20).max(50000),
  durationDays: z.number().int().min(1).max(90),
  durationLabel: z.string().trim().max(80).nullable().optional(),
  priceAmount: decimalMoneySchema,
  currency: z.string().trim().toUpperCase().length(3).default('USD'),
  difficulty: z.nativeEnum(DifficultyLevel).default(DifficultyLevel.EASY),
  maxAltitudeM: z.number().int().min(0).max(9000).nullable().optional(),
  bestSeason: z.string().trim().max(160).nullable().optional(),
  groupSize: z.string().trim().max(100).nullable().optional(),
  accommodation: z.string().trim().max(255).nullable().optional(),
  transportation: z.string().trim().max(255).nullable().optional(),
  meals: z.string().trim().max(160).nullable().optional(),
  startPoint: z.string().trim().max(160).nullable().optional(),
  endPoint: z.string().trim().max(160).nullable().optional(),
  altitudeKey: z.string().trim().max(64).nullable().optional(),
  weatherKey: z.string().trim().max(64).nullable().optional(),
  sectionsData: trekSectionsDataSchema,
  featuredImageId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  displayOrder: z.number().int().min(0).optional().default(0),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.DRAFT),
  scheduledAt: z.string().datetime().nullable().optional(),
  destinationIds: z.array(z.string().uuid()).optional(),
  highlights: z.array(z.string().trim().min(1).max(500)).optional(),
  inclusions: z.array(z.string().trim().min(1).max(1000)).optional(),
  exclusions: z.array(z.string().trim().min(1).max(1000)).optional(),
  itineraries: z.array(itineraryItemSchema).optional(),
  faqs: z.array(trekFaqItemSchema).max(100).optional(),
  galleryImageIds: z.array(z.string().uuid()).optional(),
  seo: seoInputSchema.optional(),
});

export const updateTourPackageSchema = createTourPackageSchema.partial().extend({
  expectedUpdatedAt: z.string().datetime().optional(),
});

export const updateTourStatusSchema = z.object({
  status: z.nativeEnum(PublicationStatus),
  scheduledAt: z.string().datetime().nullable().optional(),
});
