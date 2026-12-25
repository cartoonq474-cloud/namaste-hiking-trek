import crypto from 'node:crypto';
import { PublicationStatus, TourCategory } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const { toursStore, mockPrisma } = vi.hoisted(() => {
  const _store = new Map<string, any>();
  const _mock: any = {
    session: { findUnique: vi.fn(), update: vi.fn() },
    tourPackage: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    tourHighlight: { createMany: vi.fn(), deleteMany: vi.fn() },
    tourInclusion: { createMany: vi.fn(), deleteMany: vi.fn() },
    tourExclusion: { createMany: vi.fn(), deleteMany: vi.fn() },
    tourItinerary: { createMany: vi.fn(), deleteMany: vi.fn() },
    packageDestination: { createMany: vi.fn(), deleteMany: vi.fn() },
    tourGalleryImage: { createMany: vi.fn(), deleteMany: vi.fn() },
    faq: { createMany: vi.fn(), deleteMany: vi.fn() },
    seoMetadata: { findUnique: vi.fn(), create: vi.fn(), upsert: vi.fn() },
    activityLog: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  return { toursStore: _store, mockPrisma: _mock };
});

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E06 Tour Packages API', () => {
  const app = createApp();
  const managerToken = 'tour-manager-token-12345';
  const managerCsrf = computeCsrfToken('sess-tm', 'sec-tm');

  beforeEach(() => {
    toursStore.clear();
    const heliId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    const draftId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

    toursStore.set(heliId, {
      id: heliId,
      title: 'Nepal Luxury Helicopter Tour',
      slug: 'nepal-luxury-helicopter-tour',
      category: TourCategory.HELICOPTER,
      durationDays: 5,
      priceAmount: '4500.00',
      currency: 'USD',
      status: PublicationStatus.PUBLISHED,
      deletedAt: null,
    });
    toursStore.set(draftId, {
      id: draftId,
      title: 'Draft Wildlife Jeep Safari',
      slug: 'draft-wildlife-jeep-safari',
      category: TourCategory.WILDLIFE,
      durationDays: 3,
      priceAmount: '299.00',
      currency: 'USD',
      status: PublicationStatus.DRAFT,
      deletedAt: null,
    });

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(managerToken)) {
        return {
          id: 'sess-tm',
          csrfSecret: 'sec-tm',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-tm',
            email: 'manager@namastehikingtrek.com',
            fullName: 'Manager',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'content_manager',
                  rolePermissions: [
                    { permission: { code: 'tours:read' } },
                    { permission: { code: 'tours:create' } },
                    { permission: { code: 'tours:update' } },
                    { permission: { code: 'tours:publish' } },
                    { permission: { code: 'tours:delete' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.tourPackage.findMany.mockImplementation(async ({ where }: any) => {
      let list = Array.from(toursStore.values()).filter((t) => t.deletedAt === null);
      if (where?.OR?.some((c: any) => c.status === PublicationStatus.PUBLISHED)) {
        list = list.filter((t) => t.status === PublicationStatus.PUBLISHED);
      }
      if (where?.category) {
        list = list.filter((t) => t.category === where.category);
      }
      return list;
    });
    mockPrisma.tourPackage.count.mockImplementation(async ({ where }: any) => {
      let list = Array.from(toursStore.values()).filter((t) => t.deletedAt === null);
      if (where?.OR?.some((c: any) => c.status === PublicationStatus.PUBLISHED)) {
        list = list.filter((t) => t.status === PublicationStatus.PUBLISHED);
      }
      if (where?.category) {
        list = list.filter((t) => t.category === where.category);
      }
      return list.length;
    });
    mockPrisma.tourPackage.findUnique.mockImplementation(async ({ where }: any) => {
      for (const t of toursStore.values()) {
        if (where.slug && t.slug === where.slug) return t;
      }
      return null;
    });
    mockPrisma.tourPackage.findFirst.mockImplementation(async ({ where }: any) => {
      for (const t of toursStore.values()) {
        if (where.id && t.id === where.id && t.deletedAt === null) return t;
      }
      return null;
    });
    mockPrisma.tourPackage.create.mockImplementation(async ({ data }: any) => {
      const created = { id: crypto.randomUUID(), ...data, deletedAt: null };
      toursStore.set(created.id, created);
      return created;
    });
    mockPrisma.tourPackage.update.mockImplementation(async ({ where, data }: any) => {
      const existing = toursStore.get(where.id);
      const updated = { ...existing, ...data };
      toursStore.set(where.id, updated);
      return updated;
    });
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
  });

  it('GET /api/v1/tours filters by category and excludes draft tours', async () => {
    const res = await request(app).get('/api/v1/tours?category=HELICOPTER');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].slug).toBe('nepal-luxury-helicopter-tour');

    const wildlifeRes = await request(app).get('/api/v1/tours?category=WILDLIFE');
    expect(wildlifeRes.status).toBe(200);
    expect(wildlifeRes.body.data).toHaveLength(0);
  });

  it('validates TourCategory and creates draft tours via POST /api/v1/admin/tours', async () => {
    const badCat = await request(app)
      .post('/api/v1/admin/tours')
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({
        title: 'Invalid Category Tour',
        category: 'SPACESHIP',
        durationDays: 2,
        priceAmount: '250.00',
        shortDescription: 'Valid short description for test.',
        fullDescription: 'Valid full description for invalid category test.',
      });
    expect(badCat.status).toBe(400);

    const ok = await request(app)
      .post('/api/v1/admin/tours')
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({
        title: 'Kathmandu Heritage Day Tour',
        category: 'DAY_TOUR',
        durationDays: 1,
        priceAmount: '120.00',
        shortDescription: 'Guided UNESCO World Heritage sites tour in Kathmandu.',
        fullDescription: 'Full-day private tour visiting Swayambhunath, Pashupatinath, Boudhanath, and Patan Durbar Square.',
      });
    expect(ok.status).toBe(201);
    expect(ok.body.data.slug).toBe('kathmandu-heritage-day-tour');
    expect(ok.body.data.category).toBe('DAY_TOUR');
  });

  it('persists full Tour Studio sectionsData, itineraries, destinations, FAQs, and SEO via PATCH', async () => {
    const tourId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    const destId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

    const res = await request(app)
      .patch(`/api/v1/admin/tours/${tourId}`)
      .set('Cookie', `nht_sid=${managerToken}`)
      .set('X-CSRF-Token', managerCsrf)
      .send({
        title: 'Nepal Luxury Helicopter Tour',
        category: 'HELICOPTER',
        durationDays: 5,
        durationLabel: '5 Days / 4 Nights',
        startPoint: 'Kathmandu',
        endPoint: 'Kathmandu',
        altitudeKey: 'everest-heli',
        weatherKey: 'everest',
        highlights: ['Everest Flyover: Scenic helicopter landing at Kala Patthar'],
        inclusions: ['Private Helicopter Charter: Licensed mountain pilot & oxygen'],
        exclusions: ['Personal Expenses: Tips & beverages'],
        itineraries: [
          {
            dayNumber: 1,
            title: 'Kathmandu to Lukla & Kala Patthar',
            description: 'Morning flight over Everest region.',
            maxAltitudeM: 5545,
            walkingHours: '2 hours sightseeing',
            accommodation: '5-Star Hotel',
            meals: 'B, L',
          },
        ],
        destinationIds: [destId],
        faqs: [
          {
            question: 'What is the weight limit for the helicopter tour?',
            answer: 'Total passenger weight limit is 450 kg per shuttle flight.',
            category: 'general',
            isFeatured: true,
            status: 'PUBLISHED',
          },
        ],
        sectionsData: {
          hero: { regionPill: 'Helicopter Tour • Everest Himalaya' },
          sidebar: {
            ribbonText: 'LUXURY',
            durationLabel: '5 Days / 4 Nights',
            discountTiers: [{ label: '4 – 5 Persons', priceText: '$3,950 / person', isBest: true }],
          },
          overview: { overviewHeading: 'Tour Overview' },
          bookingDates: { bookSectionHeading: 'Book This Tour' },
        },
        seo: {
          metaTitle: 'Nepal Luxury Helicopter Tour (5 Days) — Namaste Hiking Trek',
          canonicalUrl: 'https://namastehikingtrek.com/tour/nepal-luxury-helicopter-tour/',
          robotsDirective: 'index,follow',
          includeInSitemap: true,
          sitemapPriority: 0.9,
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.sectionsData.hero.regionPill).toBe('Helicopter Tour • Everest Himalaya');
    expect(res.body.data.sectionsData.bookingDates.bookSectionHeading).toBe('Book This Tour');
    expect(mockPrisma.tourItinerary.createMany).toHaveBeenCalled();
    expect(mockPrisma.packageDestination.createMany).toHaveBeenCalledWith({
      data: [{ destinationId: destId, tourPackageId: tourId, displayOrder: 0 }],
    });
    expect(mockPrisma.faq.deleteMany).toHaveBeenCalledWith({ where: { tourPackageId: tourId } });
    expect(mockPrisma.faq.createMany).toHaveBeenCalled();
    expect(mockPrisma.seoMetadata.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { entityType_entityId: { entityType: 'TOUR_PACKAGE', entityId: tourId } },
      })
    );
  });
});
