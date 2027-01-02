import { DifficultyLevel, PublicationStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';
import { isValidSlug } from '../../utils/slug';

export const decimalMoneySchema = z
  .union([z.number(), z.string()])
  .transform((val) => String(val).replace(/[$,\s]/g, '').trim())
  .refine((val) => /^\d+(\.\d{1,2})?$/.test(val), {
    message: 'Price must be a valid non-negative decimal with up to 2 decimal places',
  });

export const itineraryItemSchema = z.object({
  dayNumber: z.number().int().min(1).max(90),
  title: z.string().trim().min(2).max(255),
  description: z.string().trim().min(2).max(10000),
  maxAltitudeM: z.number().int().min(0).max(9000).nullable().optional(),
  walkingHours: z.string().trim().max(64).nullable().optional(),
  accommodation: z.string().trim().max(160).nullable().optional(),
  meals: z.string().trim().max(120).nullable().optional(),
});

export const trekFaqItemSchema = z.object({
  id: z.string().uuid().optional(),
  question: z.string().trim().min(5).max(500),
  answer: z.string().trim().min(5).max(5000),
  category: z.string().trim().min(1).max(80).default('general'),
  isFeatured: z.boolean().optional().default(false),
  status: z.nativeEnum(PublicationStatus).optional().default(PublicationStatus.PUBLISHED),
});

export const seoInputSchema = z.object({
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

export const trekSectionsDataSchema = z
  .object({
    hero: z
      .object({
        regionPill: z.string().trim().max(160).optional().default(''),
        introMoreText: z.string().trim().max(3000).optional().default(''),
        badgeTitle: z.string().trim().max(120).optional().default("Travelers' Choice"),
        badgeSubtitle: z.string().trim().max(120).optional().default('Best of the Best 2026'),
        tripAdvisorRating: z.string().trim().max(16).optional().default('5.0'),
        tripAdvisorReviews: z.string().trim().max(24).optional().default('123'),
        googleRating: z.string().trim().max(16).optional().default('5.0'),
        googleReviews: z.string().trim().max(24).optional().default('169'),
        galleryUrls: z
          .array(
            z.object({
              src: z.string().trim().min(1).max(500),
              alt: z.string().trim().max(255).optional().default(''),
            })
          )
          .max(12)
          .optional()
          .default([]),
      })
      .optional(),
    tripFactsExtra: z
      .object({
        heading: z.string().trim().max(220).optional().default('Key Trip Facts'),
        destinationLabel: z.string().trim().max(120).optional().default('Nepal'),
        activityLabel: z.string().trim().max(120).optional().default('Trekking'),
        trekRegion: z.string().trim().max(160).optional().default(''),
        packageStartPoint: z.string().trim().max(160).optional().default('Kathmandu'),
        packageEndPoint: z.string().trim().max(160).optional().default('Kathmandu'),
      })
      .optional(),
    sidebar: z
      .object({
        ribbonText: z.string().trim().max(60).optional().default('BEST SELLER'),
        durationLabel: z.string().trim().max(80).optional().default(''),
        discountTiers: z
          .array(
            z.object({
              label: z.string().trim().min(1).max(80),
              priceText: z.string().trim().min(1).max(80),
              isBest: z.boolean().optional().default(false),
            })
          )
          .max(12)
          .optional()
          .default([]),
        bullets: z.array(z.string().trim().min(1).max(160)).max(10).optional().default([]),
        whatsappNumber: z.string().trim().max(40).optional().default('+9779849009919'),
      })
      .optional(),
    overview: z
      .object({
        overviewHeading: z.string().trim().max(220).optional().default('Trek Overview'),
        expertCtaTitle: z.string().trim().max(180).optional().default('Want to know more about this trek?'),
        expertCtaSubtitle: z.string().trim().max(240).optional().default('Chat with us — real trekking experts, not bots.'),
        expertCtaStatus: z.string().trim().max(120).optional().default('Replies within 6–7 hours'),
        highlightsTitle: z.string().trim().max(220).optional().default(''),
        highlightsIntro: z.string().trim().max(1000).optional().default(''),
        whyBookTitle: z.string().trim().max(220).optional().default(''),
        whyBookIntro: z.string().trim().max(2000).optional().default(''),
        whyBookCards: z
          .array(
            z.object({
              title: z.string().trim().min(1).max(180),
              description: z.string().trim().min(1).max(1500),
            })
          )
          .max(12)
          .optional()
          .default([]),
      })
      .optional(),
    itinerary: z
      .object({
        heading: z.string().trim().max(220).optional().default(''),
        intro: z.string().trim().max(2000).optional().default(''),
        dayExtras: z
          .record(
            z.string().trim().min(1).max(16),
            z.object({
              overnight: z.string().trim().max(160).optional().default(''),
              elevationChange: z.string().trim().max(120).optional().default(''),
              routeHighlight: z.string().trim().max(200).optional().default(''),
              photos: z
                .array(
                  z.object({
                    src: z.string().trim().min(1).max(500),
                    alt: z.string().trim().max(255).optional().default(''),
                  })
                )
                .max(4)
                .optional()
                .default([]),
            })
          )
          .optional()
          .default({}),
      })
      .optional(),
    bookingDates: z
      .object({
        heading: z.string().trim().max(220).optional().default(''),
        intro: z.string().trim().max(1000).optional().default(''),
        privateDatesEnabled: z.boolean().optional().default(true),
        privateNote: z.string().trim().max(600).optional().default(''),
        bookSectionHeading: z.string().trim().max(220).optional().default('Book This Trek'),
        bookSectionBody: z.string().trim().max(2500).optional().default(''),
        departures: z
          .array(
            z.object({
              startDate: z.string().trim().min(1).max(64),
              endDate: z.string().trim().min(1).max(64),
              spotsLeft: z.string().trim().max(60).optional().default('Available'),
              status: z.string().trim().max(60).optional().default('Guaranteed'),
              price: z.string().trim().max(60).optional().default(''),
            })
          )
          .max(60)
          .optional()
          .default([]),
      })
      .optional(),
    packingList: z
      .object({
        heading: z.string().trim().max(220).optional().default(''),
        rentalNotice: z.string().trim().max(300).optional().default(''),
        intro: z.string().trim().max(600).optional().default(''),
        bottomNote: z.string().trim().max(1200).optional().default(''),
        categories: z
          .array(
            z.object({
              category: z.string().trim().min(1).max(120),
              items: z.array(z.string().trim().min(1).max(300)).max(60),
            })
          )
          .max(15)
          .optional()
          .default([]),
      })
      .optional(),
    practicalDetails: z
      .object({
        heading: z.string().trim().max(220).optional().default(''),
        intro: z.string().trim().max(1200).optional().default(''),
        supportNote: z.string().trim().max(1200).optional().default(''),
        topics: z
          .array(
            z.object({
              id: z.string().trim().max(80).optional().default(''),
              icon: z.string().trim().max(40).optional().default('info'),
              title: z.string().trim().min(1).max(200),
              content: z.string().trim().min(1).max(8000),
            })
          )
          .max(40)
          .optional()
          .default([]),
      })
      .optional(),
    mapAndVisuals: z
      .object({
        altitudeTitle: z.string().trim().max(200).optional().default(''),
        altitudeIntro: z.string().trim().max(600).optional().default(''),
        altitudeRouteInfo: z.string().trim().max(2000).optional().default(''),
        weatherTitle: z.string().trim().max(200).optional().default(''),
        weatherIntro: z.string().trim().max(600).optional().default(''),
        mapTitle: z.string().trim().max(200).optional().default(''),
        mapImageSrc: z.string().trim().max(500).optional().default(''),
        mapImageAlt: z.string().trim().max(255).optional().default(''),
      })
      .optional(),
    reviews: z
      .object({
        heading: z.string().trim().max(200).optional().default('Best Himalayan Trekking Reviews'),
        subheading: z.string().trim().max(500).optional().default(''),
        statsSummary: z.string().trim().max(255).optional().default('1,549 Verified Reviews'),
        averageScore: z.string().trim().max(16).optional().default('4.9'),
        platformCounts: z
          .object({
            google: z.string().trim().max(80).optional().default('1,549 Verified Reviews'),
            tripadvisor: z.string().trim().max(80).optional().default('380 Verified Reviews'),
            trustpilot: z.string().trim().max(80).optional().default('250 Verified Reviews'),
          })
          .optional(),
        platformReviews: (() => {
          const platformReviewEntry = z.object({
            score: z.string().trim().max(16).optional().default('4.9'),
            countLabel: z.string().trim().max(80).optional().default(''),
            leaveReviewLabel: z.string().trim().max(60).optional().default('Leave a Review'),
            leaveReviewUrl: z.string().trim().max(500).optional().default(''),
            cards: z
              .array(
                z.object({
                  authorName: z.string().trim().min(1).max(120),
                  rating: z.string().trim().max(16).optional().default('5.0'),
                  dateLabel: z.string().trim().max(60).optional().default(''),
                  title: z.string().trim().max(200).optional().default(''),
                  content: z.string().trim().min(1).max(2500),
                  reviewUrl: z.string().trim().max(500).optional().default(''),
                  avatarUrl: z.string().trim().max(1000).optional().default(''),
                })
              )
              .max(20)
              .optional()
              .default([]),
          });
          return z
            .object({
              google: platformReviewEntry.optional(),
              tripadvisor: platformReviewEntry.optional(),
              trustpilot: platformReviewEntry.optional(),
            })
            .optional();
        })(),
        videoReviews: z
          .array(
            z.object({
              trekker: z.string().trim().min(1).max(120),
              trekLabel: z.string().trim().max(160).optional().default(''),
              rating: z.string().trim().max(16).optional().default('5.0'),
              dateLabel: z.string().trim().max(40).optional().default(''),
              thumbnailSrc: z.string().trim().max(500).optional().default(''),
              videoUrl: z.string().trim().max(500).optional().default(''),
            })
          )
          .max(12)
          .optional()
          .default([]),
        customerReviews: z
          .array(
            z.object({
              authorName: z.string().trim().min(1).max(120),
              country: z.string().trim().max(80).optional().default(''),
              dateLabel: z.string().trim().max(60).optional().default(''),
              title: z.string().trim().min(1).max(200),
              content: z.string().trim().min(1).max(2500),
              guideName: z.string().trim().max(120).optional().default(''),
              helpfulVotes: z.number().int().min(0).max(9999).optional().default(0),
              avatarUrl: z.string().trim().max(1000).optional().default(''),
            })
          )
          .max(12)
          .optional()
          .default([]),
        regionReturnTitle: z.string().trim().max(220).optional().default(''),
        regionReturnSubtitle: z.string().trim().max(400).optional().default(''),
        ymlEyebrow: z.string().trim().max(60).optional().default('MORE ADVENTURES'),
        ymlHeading: z.string().trim().max(160).optional().default('You might also like'),
        ymlSubtitle: z.string().trim().max(400).optional().default(''),
        relatedTreks: z
          .array(
            z.object({
              slug: z.string().trim().min(1).max(160),
              title: z.string().trim().min(1).max(200),
              badge: z.string().trim().max(80).optional().default(''),
              durationDays: z.number().int().min(1).max(90).optional(),
              priceText: z.string().trim().max(60).optional().default(''),
              ratingText: z.string().trim().max(60).optional().default('5 · 18 reviews'),
              imageSrc: z.string().trim().max(500).optional().default(''),
            })
          )
          .max(6)
          .optional()
          .default([]),
      })
      .optional(),
    includesExcludes: z
      .object({
        includesHeading: z.string().trim().max(220).optional().default('Includes'),
        excludesHeading: z.string().trim().max(220).optional().default('Excludes'),
        includesLeadText: z.string().trim().max(1000).optional().default(''),
      })
      .optional(),
    faqs: z
      .object({
        heading: z.string().trim().max(220).optional().default(''),
        intro: z.string().trim().max(1200).optional().default(''),
      })
      .optional(),
  })
  .nullable()
  .optional();

export const publicTreksQuerySchema = paginationQuerySchema.extend({
  region: z.string().trim().max(160).optional(),
  difficulty: z.nativeEnum(DifficultyLevel).optional(),
  minDays: z.coerce.number().int().min(1).optional(),
  maxDays: z.coerce.number().int().max(90).optional(),
  maxPrice: z.coerce.number().positive().optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  summary: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const adminTreksQuerySchema = publicTreksQuerySchema.extend({
  status: z.nativeEnum(PublicationStatus).optional(),
});

export const trekIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const trekSlugParamSchema = z.object({
  slug: z.string().trim().min(1).max(160),
});

export const createTrekPackageSchema = z.object({
  title: z.string().trim().min(3).max(220),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .refine(isValidSlug, 'Slug must contain lowercase letters, numbers, and single hyphens only')
    .optional(),
  regionId: z.string().uuid().nullable().optional(),
  shortDescription: z.string().trim().min(10).max(2000),
  fullDescription: z.string().trim().min(20).max(50000),
  durationDays: z.number().int().min(1).max(90),
  priceAmount: decimalMoneySchema,
  currency: z.string().trim().toUpperCase().length(3).default('USD'),
  difficulty: z.nativeEnum(DifficultyLevel).default(DifficultyLevel.MODERATE),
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

export const updateTrekPackageSchema = createTrekPackageSchema.partial().extend({
  expectedUpdatedAt: z.string().datetime().optional(),
});

export const bulkTrekStatusSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(50),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
});

export const updateTrekStatusSchema = z.object({
  status: z.nativeEnum(PublicationStatus),
  scheduledAt: z.string().datetime().nullable().optional(),
});
