import { PublicationStatus } from '@prisma/client';
import { z } from 'zod';
import { isValidSlug } from '../../utils/slug';

function safeText(maxLen: number, minLen = 0) {
  let schema = z.string().trim().max(maxLen);
  if (minLen > 0) schema = schema.min(minLen);
  return schema.refine(
    (s) => !/<script\b|javascript:/i.test(s),
    'Raw script tags or javascript: URIs are forbidden'
  );
}

export const ALLOWED_BLOCK_TYPES = [
  'hero_banner',
  'text_block',
  'feature_grid',
  'team_list',
  'cta_banner',
  'legal_clauses',
  'contact_info',
] as const;

export const pageSectionInputSchema = z.object({
  sectionKey: z.string().trim().min(2).max(80).regex(/^[a-z0-9_-]+$/),
  blockType: z.enum(ALLOWED_BLOCK_TYPES),
  heading: safeText(255).nullable().optional(),
  subheading: safeText(1000).nullable().optional(),
  contentJson: z.record(z.any()).refine(
    (obj) => !/<script\b|javascript:/i.test(JSON.stringify(obj)),
    'Structured content blocks cannot contain raw script tags or javascript: URIs'
  ),
  sortOrder: z.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
});

export const createPageSchema = z.object({
  title: safeText(220, 2),
  slug: z.string().trim().min(2).max(160).refine(isValidSlug).optional(),
  templateKey: z.string().trim().min(2).max(64).default('standard'),
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.DRAFT),
  sections: z.array(pageSectionInputSchema).optional(),
});

export const replacePageSectionsSchema = z.object({
  sections: z.array(pageSectionInputSchema).min(0).max(50),
});

export const updatePageStatusSchema = z.object({
  status: z.nativeEnum(PublicationStatus),
});

export const updatePageMetaSchema = z.object({
  title: safeText(220, 2).optional(),
  slug: z.string().trim().min(2).max(160).refine(isValidSlug).optional(),
  templateKey: z.string().trim().min(2).max(64).optional(),
});

export const pageIdParamSchema = z.object({ id: z.string().uuid() });
export const pageSlugParamSchema = z.object({ slug: z.string().trim().min(1).max(160) });
