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

export const regionSeoInputSchema = z.object({
  metaTitle: z.string().trim().max(255).nullable().optional(),
  metaDescription: z.string().trim().max(500).nullable().optional(),
  canonicalUrl: z.string().trim().max(500).nullable().optional(),
  robotsDirective: z.string().trim().max(120).nullable().optional(),
  ogTitle: z.string().trim().max(255).nullable().optional(),
  ogDescription: z.string().trim().max(500).nullable().optional(),
  ogImageId: z.string().uuid().nullable().optional(),
  ogType: z.string().trim().max(40).optional(),
  includeInSitemap: z.boolean().optional(),
  sitemapPriority: z.number().min(0.1).max(1.0).optional(),
});

export const regionSectionsDataSchema = z
  .object({
    hero: z
      .object({
        title: z.string().trim().max(160).optional().default(''),
        description: z.string().trim().max(2000).optional().default(''),
        backgroundImageUrl: z.string().trim().max(1000).optional().default(''),
        primaryCtaLabel: z.string().trim().max(80).optional().default(''),
        primaryCtaHref: z.string().trim().max(240).optional().default('#best-treks'),
        secondaryCtaLabel: z.string().trim().max(80).optional().default(''),
        secondaryCtaHref: z.string().trim().max(240).optional().default(''),
        secondaryCtaInquiryTitle: z.string().trim().max(160).optional().default(''),
      })
      .optional(),
    bestTreks: z
      .object({
        visible: z.boolean().optional().default(true),
        heading: z.string().trim().max(180).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        cards: z
          .array(
            z.object({
              title: z.string().trim().min(1).max(180),
              url: z.string().trim().max(300).optional().default(''),
              imageSrc: z.string().trim().max(600).optional().default(''),
              imageAlt: z.string().trim().max(240).optional().default(''),
              durationLabel: z.string().trim().max(40).optional().default(''),
              subregionLabel: z.string().trim().max(80).optional().default(''),
              ratingText: z.string().trim().max(60).optional().default('5.0 · Verified'),
              starCount: z.number().int().min(1).max(5).optional().default(5),
              priceLabel: z.string().trim().max(40).optional().default('Starting from'),
              priceText: z.string().trim().max(40).optional().default(''),
              maxAltitude: z.string().trim().max(40).optional().default(''),
              difficultyLabel: z.string().trim().max(100).optional().default('Moderate'),
              tags: z.array(z.string().trim().min(1).max(60)).max(5).optional().default([]),
              summary: z.string().trim().max(500).optional().default(''),
              detailsTriggerLabel: z.string().trim().max(60).optional().default('Trip highlights & details'),
              ctaLabel: z.string().trim().max(50).optional().default('Inquire Now'),
              inquiryTitle: z.string().trim().max(180).optional().default(''),
              trustNote: z.string().trim().max(80).optional().default('✓ Licensed Local Operator'),
              itineraryLinkLabel: z.string().trim().max(60).optional().default('View Itinerary →'),
            })
          )
          .max(30)
          .optional()
          .default([]),
      })
      .optional(),
    comparison: z
      .object({
        visible: z.boolean().optional().default(true),
        heading: z.string().trim().max(180).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        columns: z
          .object({
            trek: z.string().trim().max(60).optional().default('Trek'),
            experience: z.string().trim().max(60).optional().default('Experience'),
            challenge: z.string().trim().max(60).optional().default('Terrain / Challenge'),
            highlights: z.string().trim().max(60).optional().default('Main Highlights'),
          })
          .optional(),
        rows: z
          .array(
            z.object({
              trekName: z.string().trim().min(1).max(160),
              trekUrl: z.string().trim().max(300).optional().default(''),
              icon: z
                .enum(['mountain', 'waves', 'peaks', 'snowflake', 'clock', 'gem', 'map', 'flag'])
                .optional()
                .default('mountain'),
              experience: z.string().trim().max(100).optional().default(''),
              challengeLevel: z.number().int().min(1).max(4).optional().default(2),
              challengeLabel: z.string().trim().max(100).optional().default(''),
              highlights: z.string().trim().max(260).optional().default(''),
            })
          )
          .max(24)
          .optional()
          .default([]),
      })
      .optional(),
    experiences: z
      .object({
        visible: z.boolean().optional().default(true),
        heading: z.string().trim().max(180).optional().default(''),
        subtitle: z.string().trim().max(400).optional().default(''),
        cards: z
          .array(
            z.object({
              title: z.string().trim().min(1).max(140),
              description: z.string().trim().max(400).optional().default(''),
              imageSrc: z.string().trim().max(600).optional().default(''),
              imageAlt: z.string().trim().max(240).optional().default(''),
              linkLabel: z.string().trim().max(80).optional().default('View Treks →'),
              linkUrl: z.string().trim().max(300).optional().default(''),
            })
          )
          .max(12)
          .optional()
          .default([]),
      })
      .optional(),
    guide: z
      .object({
        visible: z.boolean().optional().default(true),
        whyHeading: z.string().trim().max(180).optional().default(''),
        whyItems: z.array(z.string().trim().min(1).max(260)).max(20).optional().default([]),
        whyLinkLabel: z.string().trim().max(80).optional().default(''),
        whyLinkUrl: z.string().trim().max(300).optional().default(''),
        seasonsHeading: z.string().trim().max(180).optional().default('Best Time to Trek'),
        seasons: z
          .array(
            z.object({
              label: z.string().trim().min(1).max(100),
              note: z.string().trim().max(240).optional().default(''),
              badgeText: z.string().trim().max(60).optional().default(''),
              badgeTone: z.enum(['excellent', 'good', 'rainy']).optional().default('excellent'),
            })
          )
          .max(8)
          .optional()
          .default([]),
        seasonsLinkLabel: z.string().trim().max(80).optional().default('View Detailed Season Guide →'),
        seasonsLinkUrl: z.string().trim().max(300).optional().default('nepal-travel-guide'),
        altitudeHeading: z.string().trim().max(180).optional().default('Altitude & Acclimatization'),
        altitudeItems: z.array(z.string().trim().min(1).max(260)).max(20).optional().default([]),
        altitudeLinkLabel: z.string().trim().max(80).optional().default('Learn More →'),
        altitudeLinkUrl: z.string().trim().max(300).optional().default('nepal-travel-guide'),
      })
      .optional(),
    logistics: z
      .object({
        visible: z.boolean().optional().default(true),
        heading: z.string().trim().max(180).optional().default('Essential Travel Logistics'),
        subtitle: z.string().trim().max(400).optional().default(''),
        cards: z
          .array(
            z.object({
              icon: z
                .enum(['permit', 'lodge', 'flight', 'peak', 'compass', 'shield'])
                .optional()
                .default('permit'),
              title: z.string().trim().min(1).max(140),
              items: z.array(z.string().trim().min(1).max(200)).max(12).optional().default([]),
              linkLabel: z.string().trim().max(80).optional().default('Learn More →'),
              linkUrl: z.string().trim().max(300).optional().default('nepal-travel-guide'),
            })
          )
          .max(12)
          .optional()
          .default([]),
      })
      .optional(),
    trustBand: z
      .object({
        visible: z.boolean().optional().default(true),
        title: z.string().trim().max(220).optional().default(''),
        description: z.string().trim().max(500).optional().default(''),
        ctaLabel: z.string().trim().max(80).optional().default('Request a Custom Itinerary →'),
        ctaHref: z.string().trim().max(300).optional().default(''),
        pillars: z
          .array(
            z.object({
              icon: z
                .enum(['guides', 'safe', 'emergency', 'authentic'])
                .optional()
                .default('guides'),
              title: z.string().trim().min(1).max(100),
              description: z.string().trim().max(200).optional().default(''),
            })
          )
          .max(8)
          .optional()
          .default([]),
      })
      .optional(),
    faq: z
      .object({
        visible: z.boolean().optional().default(true),
        heading: z.string().trim().max(180).optional().default('Frequently Asked Questions'),
        subtitle: z.string().trim().max(400).optional().default(''),
        items: z
          .array(
            z.object({
              question: z.string().trim().min(1).max(400),
              answer: z.string().trim().min(1).max(2500),
            })
          )
          .max(30)
          .optional()
          .default([]),
        plannerTitle: z.string().trim().max(160).optional().default(''),
        plannerDescription: z.string().trim().max(400).optional().default(''),
        plannerCtaLabel: z.string().trim().max(80).optional().default('Talk to a Trek Specialist →'),
        plannerCtaHref: z.string().trim().max(300).optional().default(''),
      })
      .optional(),
    seoExtra: z
      .object({
        ogImageUrl: z.string().trim().max(1000).optional().default(''),
        twitterTitle: z.string().trim().max(255).optional().default(''),
        twitterDescription: z.string().trim().max(500).optional().default(''),
        breadcrumbLabel: z.string().trim().max(120).optional().default(''),
        schemaName: z.string().trim().max(200).optional().default(''),
        schemaDescription: z.string().trim().max(500).optional().default(''),
      })
      .optional(),
  })
  .nullable()
  .optional();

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
  sectionsData: regionSectionsDataSchema,
  featuredImageId: z.string().uuid().nullable().optional(),
  displayOrder: z.number().int().min(0).optional().default(0),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.DRAFT),
  seo: regionSeoInputSchema.optional(),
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
