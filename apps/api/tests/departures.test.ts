import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  trekkingPackage: { findMany: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
  tourPackage: { findMany: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
  activityLog: { create: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('Admin Departures Management API', () => {
  const app = createApp();
  const adminToken = 'dep-admin-token-123';
  const adminCsrf = computeCsrfToken('sess-dep-admin', 'sec-dep-admin');
  const readonlyToken = 'dep-readonly-token-123';
  const readonlyCsrf = computeCsrfToken('sess-dep-ro', 'sec-dep-ro');

  const trekId = '11111111-1111-4111-8111-111111111111';
  const tourId = '22222222-2222-4222-8222-222222222222';

  let trekStore: any;
  let tourStore: any;

  beforeEach(() => {
    vi.clearAllMocks();

    trekStore = {
      id: trekId,
      title: 'Everest Base Camp Trek',
      slug: 'everest-base-camp-trek',
      durationDays: 12,
      priceAmount: '1390.00',
      currency: 'USD',
      status: PublicationStatus.PUBLISHED,
      region: { id: 'reg-1', name: 'Everest Region', slug: 'everest-region-treks' },
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      sectionsData: {
        hero: { regionPill: 'Everest' },
        bookingDates: {
          heading: 'EBC Dates',
          privateDatesEnabled: true,
          privateNote: 'Available year-round',
          departures: [
            {
              startDate: 'Oct 5',
              endDate: 'Oct 16, 2028',
              status: 'GUARANTEED',
              spotsLeft: '4 spots left',
              price: '$1,390',
            },
            {
              startDate: 'Mar 10',
              endDate: 'Mar 21, 2024',
              status: 'AVAILABLE',
              spotsLeft: 'Available',
              price: '$1,390',
            },
          ],
        },
      },
    };

    tourStore = {
      id: tourId,
      title: 'Kathmandu Pokhara Cultural Tour',
      slug: 'kathmandu-pokhara-tour',
      durationDays: 6,
      priceAmount: '790.00',
      currency: 'USD',
      status: PublicationStatus.PUBLISHED,
      region: null,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      sectionsData: {
        bookingDates: {
          privateDatesEnabled: true,
          departures: [
            {
              startDate: 'Nov 2',
              endDate: 'Nov 7, 2028',
              status: 'LIMITED',
              spotsLeft: '2 spots left',
              price: '$790',
            },
          ],
        },
      },
    };

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(adminToken)) {
        return {
          id: 'sess-dep-admin',
          csrfSecret: 'sec-dep-admin',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'u-admin',
            email: 'ops@namastehikingtrek.com',
            fullName: 'Ops Manager',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'content_manager',
                  rolePermissions: [
                    { permission: { code: 'packages:read' } },
                    { permission: { code: 'packages:update' } },
                    { permission: { code: 'tours:read' } },
                    { permission: { code: 'tours:update' } },
                  ],
                },
              },
            ],
          },
        };
      }
      if (where.sessionTokenHash === sha256Hex(readonlyToken)) {
        return {
          id: 'sess-dep-ro',
          csrfSecret: 'sec-dep-ro',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'u-ro',
            email: 'crm@namastehikingtrek.com',
            fullName: 'Inquiry Agent',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'inquiry_manager',
                  rolePermissions: [
                    { permission: { code: 'packages:read' } },
                    { permission: { code: 'tours:read' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.trekkingPackage.findMany.mockImplementation(async () => [trekStore]);
    mockPrisma.tourPackage.findMany.mockImplementation(async () => [tourStore]);

    mockPrisma.trekkingPackage.findFirst.mockImplementation(async ({ where }: any) =>
      where.id === trekId ? trekStore : null
    );
    mockPrisma.tourPackage.findFirst.mockImplementation(async ({ where }: any) =>
      where.id === tourId ? tourStore : null
    );

    mockPrisma.trekkingPackage.update.mockImplementation(async ({ data }: any) => {
      trekStore = {
        ...trekStore,
        sectionsData: data.sectionsData,
        updatedAt: new Date(),
      };
      return trekStore;
    });
    mockPrisma.tourPackage.update.mockImplementation(async ({ data }: any) => {
      tourStore = {
        ...tourStore,
        sectionsData: data.sectionsData,
        updatedAt: new Date(),
      };
      return tourStore;
    });

    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
  });

  it('blocks unauthenticated access to admin departures endpoints with 401', async () => {
    const res = await request(app).get('/api/v1/admin/departures');
    expect(res.status).toBe(401);
  });

  it('lists all trek and tour departures with aggregate summary', async () => {
    const res = await request(app)
      .get('/api/v1/admin/departures')
      .set('Cookie', `nht_sid=${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.packages).toHaveLength(2);
    expect(res.body.data.summary.totalPackages).toBe(2);
    expect(res.body.data.summary.totalDepartures).toBe(3);
    expect(res.body.data.summary.guaranteedDepartures).toBe(1);
    expect(res.body.data.summary.limitedDepartures).toBe(1);
    expect(res.body.data.summary.pastDepartures).toBe(1);
  });

  it('forbids mutations for read-only users', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/departures/trek/${trekId}/items`)
      .set('Cookie', `nht_sid=${readonlyToken}`)
      .set('X-CSRF-Token', readonlyCsrf)
      .send({
        items: [{ startDate: 'Nov 12', endDate: 'Nov 23, 2028', status: 'AVAILABLE' }],
      });

    expect(res.status).toBe(403);
  });

  it('appends new departures, sorts chronologically, and preserves unrelated sectionsData', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/departures/trek/${trekId}/items`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        items: [
          {
            startDate: 'Sep 1',
            endDate: 'Sep 12, 2028',
            status: 'AVAILABLE',
            spotsLeft: '8 spots left',
            price: '$1,390',
          },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.departures).toHaveLength(3);
    // Hero section must still be preserved
    expect(trekStore.sectionsData.hero).toEqual({ regionPill: 'Everest' });
    // Chronological order: 2024 -> Sep 2028 -> Oct 2028
    expect(res.body.data.departures[1].startDate).toBe('Sep 1');
    expect(res.body.data.departures[2].startDate).toBe('Oct 5');
  });

  it('updates a single departure item inline and deletes a single item', async () => {
    const patchRes = await request(app)
      .patch(`/api/v1/admin/departures/tour/${tourId}/items/0`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ status: 'SOLD OUT', spotsLeft: '0 spots left' });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.departures[0].status).toBe('SOLD OUT');
    expect(patchRes.body.data.departures[0].spotsLeft).toBe('0 spots left');

    const delRes = await request(app)
      .delete(`/api/v1/admin/departures/tour/${tourId}/items/0`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf);

    expect(delRes.status).toBe(200);
    expect(delRes.body.data.departures).toHaveLength(0);
  });

  it('replaces full package departures and private date settings via PUT', async () => {
    const res = await request(app)
      .put(`/api/v1/admin/departures/trek/${trekId}`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        privateDatesEnabled: false,
        privateNote: 'Group only during peak season',
        departures: [
          {
            startDate: 'Apr 1',
            endDate: 'Apr 12, 2028',
            status: 'GUARANTEED',
            spotsLeft: '6 spots left',
            price: '$1,450',
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.data.privateDatesEnabled).toBe(false);
    expect(res.body.data.privateNote).toBe('Group only during peak season');
    expect(res.body.data.departures).toHaveLength(1);
    expect(trekStore.sectionsData.hero).toEqual({ regionPill: 'Everest' });
  });

  it('allows up to 60 departures per package (e.g., 48 for a 12-month x 4/month schedule)', async () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const departures = months.flatMap((m) =>
      [4, 11, 18, 25].map((day) => ({
        startDate: `${m} ${day}`,
        endDate: `${m} ${Math.min(day + 5, 28)}, 2027`,
        status: 'AVAILABLE',
        spotsLeft: 'Available',
        price: '$1,390',
      }))
    );

    const res = await request(app)
      .put(`/api/v1/admin/departures/trek/${trekId}`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ departures });

    expect(res.status).toBe(200);
    expect(res.body.data.departures).toHaveLength(48);
  });

  it('supports bulk status updates across trek and tour packages', async () => {
    const res = await request(app)
      .post('/api/v1/admin/departures/bulk-update')
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        action: 'set_status',
        status: 'GUARANTEED',
        targets: [
          { entityType: 'trek', packageId: trekId, index: 1 },
          { entityType: 'tour', packageId: tourId, index: 0 },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.data.updatedPackages).toBe(2);
    expect(res.body.data.affectedDepartures).toBe(2);
    expect(trekStore.sectionsData.bookingDates.departures[1].status).toBe('GUARANTEED');
    expect(tourStore.sectionsData.bookingDates.departures[0].status).toBe('GUARANTEED');
  });

  it('rolls past departure dates forward to the next upcoming year', async () => {
    const res = await request(app)
      .post('/api/v1/admin/departures/roll-past')
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.data.updatedPackages).toBe(1);
    expect(res.body.data.rolledDepartures).toBe(1);
    const rolledRow = trekStore.sectionsData.bookingDates.departures.find((d: any) => d.startDate === 'Mar 10');
    expect(rolledRow).toBeDefined();
    expect(rolledRow.endDate).not.toContain('2024');
  });

  it('serves only real upcoming CMS departures on public GET /api/v1/departures and reflects admin mutations immediately', async () => {
    const publicRes = await request(app).get('/api/v1/departures');
    expect(publicRes.status).toBe(200);
    expect(publicRes.headers['cache-control']).toContain('no-store');
    expect(publicRes.body.data.packages).toHaveLength(2);
    // Past 2024 departure on EBC must be excluded; only real upcoming 2028 dates remain
    expect(publicRes.body.data.summary.totalDepartures).toBe(2);
    expect(publicRes.body.data.summary.guaranteedDepartures).toBe(1);
    expect(publicRes.body.data.summary.limitedDepartures).toBe(1);

    const ebcPkg = publicRes.body.data.packages.find((p: any) => p.slug === 'everest-base-camp-trek');
    expect(ebcPkg).toBeDefined();
    expect(ebcPkg.regionKey).toBe('everest');
    expect(ebcPkg.url).toBe('treks/everest-base-camp-trek');
    expect(ebcPkg.departures).toHaveLength(1);
    expect(ebcPkg.departures[0]).toMatchObject({
      startIso: '2028-10-05',
      endIso: '2028-10-16',
      status: 'GUARANTEED',
      statusTone: 'guaranteed',
      seatsLeft: 4,
      priceUsd: 1390,
    });

    // Add a new real departure via Admin API and verify public endpoint immediately reflects it
    const addRes = await request(app)
      .post(`/api/v1/admin/departures/trek/${trekId}/items`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        items: [
          {
            startDate: 'Nov 12',
            endDate: 'Nov 23, 2028',
            status: 'AVAILABLE',
            spotsLeft: '8 spots left',
            price: '$1,420',
          },
        ],
      });
    expect(addRes.status).toBe(201);

    const filteredRes = await request(app)
      .get('/api/v1/departures')
      .query({ entityType: 'trek', slug: 'everest-base-camp-trek' });
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.data.packages).toHaveLength(1);
    expect(filteredRes.body.data.packages[0].departures).toHaveLength(2);
    expect(filteredRes.body.data.packages[0].departures[1]).toMatchObject({
      startIso: '2028-11-12',
      endIso: '2028-11-23',
      seatsLeft: 8,
      priceUsd: 1420,
    });

    // Delete the tour's only departure and verify public endpoint returns 0 departures (no random dates)
    const delTourRes = await request(app)
      .delete(`/api/v1/admin/departures/tour/${tourId}/items/0`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(delTourRes.status).toBe(200);

    const tourPublicRes = await request(app)
      .get('/api/v1/departures')
      .query({ entityType: 'tour', slug: 'kathmandu-pokhara-tour' });
    expect(tourPublicRes.status).toBe(200);
    expect(tourPublicRes.body.data.packages).toHaveLength(1);
    expect(tourPublicRes.body.data.packages[0].departures).toHaveLength(0);
    expect(tourPublicRes.body.data.summary.totalDepartures).toBe(0);
  });
});
