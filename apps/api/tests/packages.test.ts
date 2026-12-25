import crypto from 'node:crypto';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const { packagesStore, mockPrisma } = vi.hoisted(() => {
  const _store = new Map<string, any>();
  const _mock: any = {
    session: { findUnique: vi.fn(), update: vi.fn() },
    trekkingPackage: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    trekkingHighlight: { createMany: vi.fn(), deleteMany: vi.fn() },
    trekkingInclusion: { createMany: vi.fn(), deleteMany: vi.fn() },
    trekkingExclusion: { createMany: vi.fn(), deleteMany: vi.fn() },
    trekkingItinerary: { createMany: vi.fn(), deleteMany: vi.fn() },
    packageDestination: { createMany: vi.fn(), deleteMany: vi.fn() },
    trekkingGalleryImage: { createMany: vi.fn(), deleteMany: vi.fn() },
    faq: { createMany: vi.fn(), deleteMany: vi.fn() },
    seoMetadata: { findUnique: vi.fn(), create: vi.fn(), upsert: vi.fn() },
    activityLog: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  return { packagesStore: _store, mockPrisma: _mock };
});

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E05 Trekking Packages Public & Admin API', () => {
  const app = createApp();
  const editorToken = 'editor-token-123456';
  const managerToken = 'manager-token-123456';
  const editorCsrf = computeCsrfToken('sess-editor', 'sec-editor');
  const managerCsrf = computeCsrfToken('sess-manager', 'sec-manager');

  beforeEach(() => {
    packagesStore.clear();
    const pubId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const draftId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

    packagesStore.set(pubId, {
      id: pubId,
      title: 'Everest Base Camp Trek',
      slug: 'everest-base-camp-trek',
      shortDescription: 'Classic 14-day Khumbu trek to Everest Base Camp.',
      fullDescription: 'Full Everest Base Camp itinerary and mountain experience.',
      durationDays: 14,
      priceAmount: '1345.00',
      currency: 'USD',
      difficulty: 'MODERATE',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date(),
      scheduledAt: null,
      deletedAt: null,
    });
    packagesStore.set(draftId, {
      id: draftId,
      title: 'Unpublished Secret Ridge Trek',
      slug: 'unpublished-secret-ridge-trek',
      shortDescription: 'Draft trek not yet ready for public visitors.',
      fullDescription: 'Draft full description for internal editing only.',
      durationDays: 10,
      priceAmount: '999.00',
      currency: 'USD',
      difficulty: 'CHALLENGING',
      status: PublicationStatus.DRAFT,
      publishedAt: null,
      scheduledAt: null,
      deletedAt: null,
    });

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(editorToken)) {
        return {
          id: 'sess-editor',
          csrfSecret: 'sec-editor',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-editor',
            email: 'editor@namastehikingtrek.com',
            fullName: 'Editor',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'editor',
                  rolePermissions: [
                    { permission: { code: 'packages:read' } },
                    { permission: { code: 'packages:create' } },
                    { permission: { code: 'packages:update' } },
                  ],
                },
              },
            ],
          },
        };
      }
      if (where.sessionTokenHash === sha256Hex(managerToken)) {
        return {
          id: 'sess-manager',
          csrfSecret: 'sec-manager',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-manager',
            email: 'manager@namastehikingtrek.com',
            fullName: 'Content Manager',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'content_manager',
                  rolePermissions: [
                    { permission: { code: 'packages:read' } },
                    { permission: { code: 'packages:create' } },
                    { permission: { code: 'packages:update' } },
                    { permission: { code: 'packages:publish' } },
                    { permission: { code: 'packages:delete' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.trekkingPackage.findMany.mockImplementation(async ({ where }: any) => {
      const list = Array.from(packagesStore.values()).filter((p) => p.deletedAt === null);
      if (where?.OR?.some((c: any) => c.status === PublicationStatus.PUBLISHED)) {
        return list.filter((p) => p.status === PublicationStatus.PUBLISHED);
      }
      return list;
    });

    mockPrisma.trekkingPackage.count.mockImplementation(async ({ where }: any) => {
      const list = Array.from(packagesStore.values()).filter((p) => p.deletedAt === null);
      if (where?.OR?.some((c: any) => c.status === PublicationStatus.PUBLISHED)) {
        return list.filter((p) => p.status === PublicationStatus.PUBLISHED).length;
      }
      return list.length;
    });

    mockPrisma.trekkingPackage.findFirst.mockImplementation(async ({ where }: any) => {
      for (const p of packagesStore.values()) {
        if (p.deletedAt !== null) continue;
        if (where.slug && p.slug !== where.slug) continue;
        if (where.id && p.id !== where.id) continue;
        if (where.OR?.some((c: any) => c.status === PublicationStatus.PUBLISHED) && p.status !== PublicationStatus.PUBLISHED) {
          continue;
        }
        return p;
      }
      return null;
    });

    mockPrisma.trekkingPackage.findUnique.mockImplementation(async ({ where }: any) => {
      for (const p of packagesStore.values()) {
        if (where.slug && p.slug === where.slug) return p;
      }
      return null;
    });

    mockPrisma.trekkingPackage.create.mockImplementation(async ({ data }: any) => {
      const created = { id: crypto.randomUUID(), ...data, deletedAt: null };
      packagesStore.set(created.id, created);
      return created;
    });

    mockPrisma.trekkingPackage.update.mockImplementation(async ({ where, data }: any) => {
      const target = packagesStore.get(where.id);
      if (!target) throw new Error('Not found');
      Object.assign(target, data);
      return target;
    });

    mockPrisma.seoMetadata.findUnique.mockResolvedValue(null);
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
  });

  it('public GET /api/v1/treks returns only published packages and hides drafts', async () => {
    const res = await request(app).get('/api/v1/treks');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].slug).toBe('everest-base-camp-trek');

    const draftRes = await request(app).get('/api/v1/treks/unpublished-secret-ridge-trek');
    expect(draftRes.status).toBe(404);
  });

  it('enforces slug uniqueness and decimal price validation on admin create', async () => {
    const dupRes = await request(app)
      .post('/api/v1/admin/packages')
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({
        title: 'Everest Base Camp Trek',
        slug: 'everest-base-camp-trek',
        durationDays: 14,
        priceAmount: '1345.00',
        shortDescription: 'Duplicate slug test description here.',
        fullDescription: 'Long enough full description for duplicate slug test validation.',
      });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('SLUG_EXISTS');

    const badPriceRes = await request(app)
      .post('/api/v1/admin/packages')
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({
        title: 'Mardi Himal Trek',
        durationDays: 6,
        priceAmount: 'not-a-price',
        shortDescription: 'Valid short description for testing.',
        fullDescription: 'Valid full description for testing invalid decimal price.',
      });
    expect(badPriceRes.status).toBe(400);
    expect(badPriceRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('prevents Editor from publishing while allowing Content Manager to publish and soft-delete', async () => {
    const draftId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

    const editorPublish = await request(app)
      .patch(`/api/v1/admin/packages/${draftId}/status`)
      .set('Cookie', `nht_sid=${editorToken}`)
      .set('X-CSRF-Token', editorCsrf)
      .send({ status: 'PUBLISHED' });
    expect(editorPublish.status).toBe(403);

    const managerPublish = await request(app)
      .patch(`/api/v1/admin/packages/${draftId}/status`)
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({ status: 'PUBLISHED' });
    expect(managerPublish.status).toBe(200);
    expect(managerPublish.body.data.status).toBe('PUBLISHED');

    const managerDelete = await request(app)
      .delete(`/api/v1/admin/packages/${draftId}`)
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf);
    expect(managerDelete.status).toBe(204);
    expect(packagesStore.get(draftId).deletedAt).toBeTruthy();
  });

  it('saves section-by-section studio data and itinerary days via PATCH', async () => {
    const pubId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const destId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    const res = await request(app)
      .patch(`/api/v1/admin/packages/${pubId}`)
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({
        destinationIds: [destId],
        faqs: [
          {
            question: 'When is the best time to trek the Langtang Valley?',
            answer: 'Autumn (September to November) and Spring (March to May) offer clear mountain views.',
            category: 'general',
            isFeatured: true,
            status: 'PUBLISHED',
          },
        ],
        itineraries: [
          {
            dayNumber: 1,
            title: 'Arrival in Kathmandu',
            description: 'Airport pickup and pre-trek briefing.',
            maxAltitudeM: 1400,
            walkingHours: '25 min',
            accommodation: '3-star Hotel',
            meals: 'Breakfast',
          },
        ],
        sectionsData: {
          hero: { regionPill: 'Langtang Region • Classic Himalayan Trek' },
          tripFactsExtra: { heading: 'Key Trip Facts' },
          overview: {
            overviewHeading: 'Trek Overview',
            highlightsTitle: 'Langtang Valley Trek Highlights',
          },
          includesExcludes: {
            includesHeading: 'What includes in this Langtang Valley trek?',
            excludesHeading: 'What Excludes in this Langtang Valley trek?',
          },
          bookingDates: {
            heading: 'Booking Dates & Availability for Langtang Valley Trek',
            bookSectionHeading: 'Book This Trek',
          },
          sidebar: {
            ribbonText: 'BEST SELLER',
            discountTiers: [{ label: '15 – 20 Persons', priceText: '$590 / person', isBest: true }],
          },
          itinerary: {
            heading: 'Langtang Valley Trek Itinerary: Day by Day Details',
            intro: 'Our well-paced 11-day itinerary balances cultural warm-up and gradual altitude gain.',
            dayExtras: {
              '1': {
                overnight: 'Kathmandu',
                elevationChange: 'Arrival day',
                routeHighlight: 'Airport pickup, check-in & pre-trek briefing',
                photos: [
                  {
                    src: '../../images/treks/langtang-valley/langtang-trek-snowy-mountain-landscape-05.jpg',
                    alt: 'Snow-capped Himalayan peaks above Langtang Valley',
                  },
                ],
              },
            },
          },
          packingList: {
            heading: 'Packing List for Langtang Valley Trek',
            rentalNotice: "Don't have it? Rent it with us — USD 1/day per item",
            intro: 'Check off items as you pack them. Your packing state is saved automatically in your browser!',
            bottomNote: 'This packing list is a guide, not a rulebook.',
            categories: [
              {
                category: 'Hiking Gear',
                items: ['Trekking Poles — Trail stabilizers, save those knees downhill! • 1 pair'],
              },
            ],
          },
          mapAndVisuals: {
            altitudeTitle: 'Altitude Profile of Langtang Valley Trek',
            altitudeIntro: 'Interactive elevation map showing daily gain and acclimatization stopping points.',
            altitudeRouteInfo: 'Drive to Syabrubesi (1,450 m) and ascend to Kyanjin Gompa (3,830 m).',
            weatherTitle: 'Weather on the Langtang Valley Trek',
            weatherIntro: 'Toggle between daily variation and monthly averages.',
            mapTitle: 'Langtang Valley Trek Map',
            mapImageSrc: '../../images/treks/langtang-valley/langtang-trek-snowy-mountain-landscape-05.jpg',
            mapImageAlt: 'Langtang Valley Trek Mountain Scenery',
          },
          practicalDetails: {
            heading: 'Read before you book: Langtang Valley Trek',
            intro: 'Detailed guidelines covering permits, teahouses, altitude acclimatization, and seasonal weather.',
            supportNote: 'If you have any specific questions, email or WhatsApp our lead team.',
            topics: [
              {
                id: 'accommodation',
                icon: 'bed',
                title: 'Accommodation for the Langtang Valley Trek',
                content: 'Stay 3 nights in a 3-star hotel in Kathmandu and 7 nights in local mountain teahouses.',
              },
            ],
          },
          reviews: {
            heading: 'Best Himalayan Trekking Reviews',
            subheading: 'Over 15,000 adventure seekers have explored Everest, Annapurna, and Manaslu with Namaste Hiking Trek.',
            statsSummary: '1,549 Verified Reviews',
            averageScore: '4.9',
            platformCounts: {
              google: '1,549 Verified Reviews',
              tripadvisor: '380 Verified Reviews',
              trustpilot: '250 Verified Reviews',
              sourceforge: '120 Verified Reviews',
            },
            videoReviews: [
              {
                trekker: 'Emma',
                trekLabel: 'Langtang Valley Explorer',
                rating: '5.0',
                dateLabel: '28 February',
                thumbnailSrc: '../../images/video-thumb-emma.png',
                videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
              },
            ],
            customerReviews: [
              {
                authorName: 'Madeline Thomson',
                country: 'AUSTRALIA',
                dateLabel: '16th June 2026',
                title: 'an unforgettable Langtang Valley Trek experience',
                content: 'Our Langtang Valley trek with Namaste Hiking Trek went beyond every expectation.',
                guideName: 'Sagar Gurung',
                helpfulVotes: 15,
              },
            ],
            regionReturnTitle: 'Explore More in Langtang Region & Prepare for Nepal',
            regionReturnSubtitle: 'Compare regional itineraries, browse all 39 trek routes, or review essential gear.',
            ymlEyebrow: 'MORE ADVENTURES',
            ymlHeading: 'You might also like',
            ymlSubtitle: 'Handpicked trips in the Langtang and surrounding Himalayan valleys.',
            relatedTreks: [
              {
                slug: 'gosaikunda-lake-trek',
                title: 'Gosaikunda Lake Trek (7 Days)',
                badge: 'Langtang Region',
                durationDays: 7,
                priceText: 'USD 695',
                ratingText: '5 · 18 reviews',
                imageSrc: '../../images/treks/gosaikunda-lake/gosaikunda-lake-trek-mountain-panorama-prayer-flags-09.jpg',
              },
            ],
          },
          faqs: {
            heading: 'Frequently Asked Questions for Langtang Valley Trek',
            intro: 'Answers covering permits, teahouses, altitude safety, and logistics.',
          },
        },
      });
    expect(res.status).toBe(200);
    expect(res.body.data.sectionsData.hero.regionPill).toBe('Langtang Region • Classic Himalayan Trek');
    expect(res.body.data.sectionsData.tripFactsExtra.heading).toBe('Key Trip Facts');
    expect(res.body.data.sectionsData.overview.overviewHeading).toBe('Trek Overview');
    expect(res.body.data.sectionsData.overview.highlightsTitle).toBe('Langtang Valley Trek Highlights');
    expect(res.body.data.sectionsData.includesExcludes.includesHeading).toBe('What includes in this Langtang Valley trek?');
    expect(res.body.data.sectionsData.includesExcludes.excludesHeading).toBe('What Excludes in this Langtang Valley trek?');
    expect(res.body.data.sectionsData.bookingDates.heading).toBe('Booking Dates & Availability for Langtang Valley Trek');
    expect(res.body.data.sectionsData.bookingDates.bookSectionHeading).toBe('Book This Trek');
    expect(res.body.data.sectionsData.itinerary.dayExtras['1'].overnight).toBe('Kathmandu');
    expect(res.body.data.sectionsData.packingList.heading).toBe('Packing List for Langtang Valley Trek');
    expect(res.body.data.sectionsData.packingList.categories[0].items[0]).toContain('Trekking Poles');
    expect(res.body.data.sectionsData.mapAndVisuals.altitudeTitle).toBe('Altitude Profile of Langtang Valley Trek');
    expect(res.body.data.sectionsData.mapAndVisuals.altitudeIntro).toContain('Interactive elevation map');
    expect(res.body.data.sectionsData.mapAndVisuals.weatherIntro).toContain('daily variation');
    expect(res.body.data.sectionsData.practicalDetails.heading).toBe('Read before you book: Langtang Valley Trek');
    expect(res.body.data.sectionsData.practicalDetails.topics[0].id).toBe('accommodation');
    expect(res.body.data.sectionsData.practicalDetails.topics[0].icon).toBe('bed');
    expect(res.body.data.sectionsData.reviews.averageScore).toBe('4.9');
    expect(res.body.data.sectionsData.reviews.platformCounts.tripadvisor).toBe('380 Verified Reviews');
    expect(res.body.data.sectionsData.reviews.relatedTreks[0].slug).toBe('gosaikunda-lake-trek');
    expect(res.body.data.sectionsData.faqs.heading).toBe('Frequently Asked Questions for Langtang Valley Trek');
    expect(mockPrisma.trekkingItinerary.createMany).toHaveBeenCalled();
    expect(mockPrisma.packageDestination.createMany).toHaveBeenCalled();
    expect(mockPrisma.faq.deleteMany).toHaveBeenCalledWith({ where: { trekkingPackageId: pubId } });
    expect(mockPrisma.faq.createMany).toHaveBeenCalled();
  });

  it('persists full SEO metadata, structured data JSON-LD, and scheduled release via PATCH', async () => {
    const pubId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const ogImgId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
    const scheduledAt = '2026-12-25T06:00:00.000Z';

    const res = await request(app)
      .patch(`/api/v1/admin/packages/${pubId}`)
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({
        status: 'SCHEDULED',
        scheduledAt,
        seo: {
          metaTitle: 'Everest Base Camp Trek (14 Days) — Namaste Hiking Trek',
          metaDescription: 'Guided 14-day Everest Base Camp trek from Kathmandu with acclimatization days and certified Sherpa guides.',
          canonicalUrl: 'https://namastehikingtrek.com/treks/everest-base-camp-trek/',
          robotsDirective: 'index,follow',
          ogTitle: 'Everest Base Camp Trek — 14 Days Guided Adventure',
          ogDescription: 'Trek to Kala Patthar and Everest Base Camp with local experts.',
          ogImageId: ogImgId,
          ogType: 'article',
          includeInSitemap: true,
          sitemapPriority: 0.9,
          structuredDataJson: {
            '@context': 'https://schema.org',
            '@type': 'TouristTrip',
            name: 'Everest Base Camp Trek (14 Days)',
          },
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('SCHEDULED');
    expect(mockPrisma.seoMetadata.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { entityType_entityId: { entityType: 'TREKKING_PACKAGE', entityId: pubId } },
        update: expect.objectContaining({
          robotsDirective: 'index,follow',
          ogImageId: ogImgId,
          sitemapPriority: 0.9,
          includeInSitemap: true,
        }),
      })
    );
  });
});
