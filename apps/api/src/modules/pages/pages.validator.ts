import { PublicationStatus } from '@prisma/client';
import { z } from 'zod';
import { isValidPageSlug } from '../../utils/slug';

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
  'stats_bar',
  'feature_grid',
  'comparison_table',
  'checklist_group',
  'timeline_steps',
  'team_list',
  'document_gallery',
  'job_listings',
  'testimonial_showcase',
  'faq_list',
  'contact_info',
  'legal_clauses',
  'cta_banner',
] as const;

export const ALLOWED_TEMPLATE_KEYS = [
  'standard',
  'landing',
  'directory',
  'company',
  'guide_profile',
  'travel_guide',
  'conversion',
  'legal',
  'about',
] as const;

export const pageSeoInputSchema = z.object({
  metaTitle: safeText(255).nullable().optional(),
  metaDescription: safeText(500).nullable().optional(),
  canonicalUrl: safeText(500).nullable().optional(),
  robotsDirective: safeText(120).nullable().optional(),
  ogTitle: safeText(255).nullable().optional(),
  ogDescription: safeText(500).nullable().optional(),
  ogImageId: z.string().uuid().nullable().optional(),
  ogType: safeText(40).optional(),
  includeInSitemap: z.boolean().optional(),
  sitemapPriority: z.number().min(0.1).max(1.0).optional(),
});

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
  slug: z.string().trim().min(2).max(160).refine(isValidPageSlug).optional(),
  templateKey: z.string().trim().min(2).max(64).default('standard'),
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.DRAFT),
  sections: z.array(pageSectionInputSchema).max(60).optional(),
  seo: pageSeoInputSchema.optional(),
});

export const replacePageSectionsSchema = z.object({
  sections: z.array(pageSectionInputSchema).min(0).max(60),
});

export const updatePageStatusSchema = z.object({
  status: z.nativeEnum(PublicationStatus),
});

export const updatePageMetaSchema = z.object({
  title: safeText(220, 2).optional(),
  slug: z.string().trim().min(2).max(160).refine(isValidPageSlug).optional(),
  templateKey: z.string().trim().min(2).max(64).optional(),
  status: z.nativeEnum(PublicationStatus).optional(),
  seo: pageSeoInputSchema.optional(),
});

export const pageIdParamSchema = z.object({ id: z.string().uuid() });
export const pageSlugParamSchema = z.object({ slug: z.string().trim().min(1).max(160) });

export const syncGuideToTeamSchema = z.object({
  action: z.enum(['add', 'remove']).default('add'),
  targetGroup: z.enum(['leadership', 'guides', 'support']).optional(),
  badgeLabel: safeText(80).optional(),
});
