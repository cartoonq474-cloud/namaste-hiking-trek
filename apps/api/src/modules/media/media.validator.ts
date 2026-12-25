import { z } from 'zod';
import {
  ALLOWED_IMAGE_FORMATS,
  ALLOWED_VIDEO_FORMATS,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
} from '../../config/cloudinary';
import { paginationQuerySchema } from '../../utils/pagination';

export const mediaListQuerySchema = paginationQuerySchema.extend({
  folder: z.string().trim().max(160).optional(),
  format: z.string().trim().toLowerCase().max(24).optional(),
  resourceType: z.enum(['image', 'video']).optional(),
});

export const mediaIdParamSchema = z.object({ id: z.string().uuid() });

export const signUploadSchema = z.object({
  folder: z
    .string()
    .trim()
    .regex(/^nht\/[a-z0-9/_-]+$/, 'Folder must be under nht/ namespace (lowercase alphanumeric, /, -, _)')
    .default('nht/general'),
  publicId: z
    .string()
    .trim()
    .regex(/^[a-z0-9_-]{2,120}$/)
    .optional(),
  resourceType: z.enum(['image', 'video']).optional().default('image'),
});

export const confirmUploadSchema = z
  .object({
    cloudinaryPublicId: z.string().trim().min(2).max(255),
    secureUrl: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), 'Media URL must use HTTPS'),
    resourceType: z.enum(['image', 'video']).optional().default('image'),
    format: z.string().trim().toLowerCase().min(2).max(16),
    bytes: z.number().int().min(1),
    width: z.number().int().min(1).max(20000).nullable().optional(),
    height: z.number().int().min(1).max(20000).nullable().optional(),
    folder: z.string().trim().max(160).default('nht/general'),
    title: z.string().trim().max(255).nullable().optional(),
    altText: z.string().trim().max(500).nullable().optional(),
    caption: z.string().trim().max(1000).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.resourceType === 'video') {
      if (!ALLOWED_VIDEO_FORMATS.has(data.format)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['format'],
          message: 'Unsupported video format (allowed: mp4, webm, mov)',
        });
      }
      if (data.bytes > MAX_VIDEO_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bytes'],
          message: `Video exceeds maximum allowed size of ${MAX_VIDEO_BYTES} bytes`,
        });
      }
    } else {
      if (!ALLOWED_IMAGE_FORMATS.has(data.format)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['format'],
          message: 'Unsupported image format (allowed: jpg, jpeg, png, webp, avif, svg, gif)',
        });
      }
      if (data.bytes > MAX_IMAGE_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bytes'],
          message: `File exceeds maximum allowed size of ${MAX_IMAGE_BYTES} bytes`,
        });
      }
    }
  });

export const updateMediaSchema = z.object({
  title: z.string().trim().max(255).nullable().optional(),
  altText: z.string().trim().max(500).nullable().optional(),
  caption: z.string().trim().max(1000).nullable().optional(),
  folder: z
    .string()
    .trim()
    .regex(/^nht\/[a-z0-9/_-]+$/, 'Folder must be under nht/ namespace')
    .optional(),
  resourceType: z.enum(['image', 'video']).optional(),
  secureUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith('https://'), 'Media URL must use HTTPS')
    .optional(),
  cloudinaryPublicId: z.string().trim().min(2).max(255).optional(),
  format: z
    .string()
    .trim()
    .toLowerCase()
    .refine((f) => ALLOWED_IMAGE_FORMATS.has(f) || ALLOWED_VIDEO_FORMATS.has(f), 'Unsupported media format')
    .optional(),
  bytes: z.number().int().min(1).max(MAX_VIDEO_BYTES).optional(),
  width: z.number().int().min(1).max(20000).nullable().optional(),
  height: z.number().int().min(1).max(20000).nullable().optional(),
});
