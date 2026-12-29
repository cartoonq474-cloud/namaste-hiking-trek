import { RedirectType, SeoEntityType } from '@prisma/client';
import { z } from 'zod';

export const seoEntityParamSchema = z.object({
  entityType: z.nativeEnum(SeoEntityType),
  entityId: z.string().uuid(),
});

export const upsertSeoSchema = z.object({
  metaTitle: z.string().trim().max(255).nullable().optional(),
  metaDescription: z.string().trim().max(500).nullable().optional(),
  canonicalUrl: z.string().trim().url().max(500).nullable().optional(),
  robotsDirective: z.string().trim().max(120).nullable().optional(),
  ogTitle: z.string().trim().max(255).nullable().optional(),
  ogDescription: z.string().trim().max(500).nullable().optional(),
  ogImageId: z.string().uuid().nullable().optional(),
  ogType: z.string().trim().max(40).optional(),
  structuredDataJson: z.record(z.any()).nullable().optional(),
  includeInSitemap: z.boolean().optional(),
  sitemapPriority: z.number().min(0.1).max(1.0).optional(),
});

export const createRedirectSchema = z
  .object({
    sourcePath: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine((p) => p.startsWith('/'), 'sourcePath must start with /'),
    destinationPath: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine((p) => p.startsWith('/') || p.startsWith('https://'), 'destinationPath must start with / or https://'),
    redirectType: z.nativeEnum(RedirectType).default(RedirectType.PERMANENT_301),
    isActive: z.boolean().optional().default(true),
  })
  .refine((data) => data.sourcePath !== data.destinationPath, {
    message: 'Redirect sourcePath and destinationPath cannot be identical (loop prevented)',
    path: ['destinationPath'],
  });

export const updateRedirectSchema = z
  .object({
    sourcePath: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine((p) => p.startsWith('/'), 'sourcePath must start with /')
      .optional(),
    destinationPath: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine((p) => p.startsWith('/') || p.startsWith('https://'), 'destinationPath must start with / or https://')
      .optional(),
    redirectType: z.nativeEnum(RedirectType).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => !data.sourcePath || !data.destinationPath || data.sourcePath !== data.destinationPath,
    {
      message: 'Redirect sourcePath and destinationPath cannot be identical (loop prevented)',
      path: ['destinationPath'],
    }
  );

export const idParamSchema = z.object({ id: z.string().uuid() });

export const bulkRedirectSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(100),
  action: z.enum(['activate', 'pause', 'delete']),
});

export const settingKeyParamSchema = z.object({
  key: z.string().trim().min(2).max(120).regex(/^[a-z0-9._-]+$/),
});

export const upsertSettingSchema = z.object({
  valueJson: z.any(),
  group: z.string().trim().min(2).max(64).default('general'),
  isPublic: z.boolean().default(false),
});

export const batchUpsertSettingsSchema = z.object({
  items: z
    .array(
      z.object({
        key: z.string().trim().min(2).max(120).regex(/^[a-z0-9._-]+$/),
        valueJson: z.any(),
        group: z.string().trim().min(2).max(64).default('general'),
        isPublic: z.boolean().default(false),
      })
    )
    .min(1)
    .max(25),
});
