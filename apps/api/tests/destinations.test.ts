import crypto from 'node:crypto';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const { destStore, regionStore, mockPrisma } = vi.hoisted(() => {
  const _store = new Map<string, any>();
  const _regionStore = new Map<string, any>();
  const _mock: any = {
    session: { findUnique: vi.fn(), update: vi.fn() },
    destination: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    region: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    packageDestination: { createMany: vi.fn() },
    seoMetadata: { findUnique: vi.fn(), create: vi.fn(), upsert: vi.fn() },
    activityLog: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  return { destStore: _store, regionStore: _regionStore, mockPrisma: _mock };
});

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E07 Destinations & Regions API', () => {
  const app = createApp();
  const token = 'dest-mgr-token-12345';
  const csrf = computeCsrfToken('sess-dm', 'sec-dm');
  const adminToken = 'dest-admin-token-67890';
  const adminCsrf = computeCsrfToken('sess-admin', 'sec-admin');

  const destId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  const regionId = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    vi.clearAllMocks();
    destStore.clear();
    regionStore.clear();
    destStore.set(destId, {
      id: destId,
      name: 'Everest Khumbu',
      slug: 'everest-khumbu',
      status: PublicationStatus.PUBLISHED,
      deletedAt: null,
    });
    destStore.set('d2', {
      id: 'd2',
      name: 'Hidden Draft Valley',
      slug: 'hidden-draft-valley',
      status: PublicationStatus.DRAFT,
      deletedAt: null,
    });
    regionStore.set(regionId, {
      id: regionId,
      name: 'Everest Region',
      slug: 'everest-region-treks',
      status: PublicationStatus.PUBLISHED,
      deletedAt: null,
    });

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(token)) {
        return {
          id: 'sess-dm',
          csrfSecret: 'sec-dm',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-dm',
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
                    { permission: { code: 'destinations:read' } },
                    { permission: { code: 'destinations:create' } },
                    { permission: { code: 'destinations:update' } },
                    { permission: { code: 'destinations:publish' } },
                  ],
                },
              },
            ],
          },
        };
      }
      if (where.sessionTokenHash === sha256Hex(adminToken)) {
        return {
          id: 'sess-admin',
          csrfSecret: 'sec-admin',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-admin',
            email: 'admin@namastehikingtrek.com',
            fullName: 'Admin',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'administrator',
                  rolePermissions: [
                    { permission: { code: 'destinations:read' } },
                    { permission: { code: 'destinations:create' } },
                    { permission: { code: 'destinations:update' } },
                    { permission: { code: 'destinations:publish' } },
                    { permission: { code: 'destinations:delete' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.destination.findMany.mockImplementation(async ({ where }: any) => {
      let list = Array.from(destStore.values()).filter((d) => d.deletedAt === null);
      if (where?.status) list = list.filter((d) => d.status === where.status);
      return list;
    });
    mockPrisma.destination.count.mockImplementation(async ({ where }: any) => {
      let list = Array.from(destStore.values()).filter((d) => d.deletedAt === null);
      if (where?.status) list = list.filter((d) => d.status === where.status);
      return list.length;
    });
    mockPrisma.region.findMany.mockImplementation(async () =>
      Array.from(regionStore.values()).filter((r) => r.deletedAt === null)
    );
    mockPrisma.destination.findUnique.mockImplementation(async ({ where }: any) => {
      for (const d of destStore.values()) if (d.slug === where.slug) return d;
      return null;
    });
    mockPrisma.destination.create.mockImplementation(async ({ data }: any) => {
      const created = { id: crypto.randomUUID(), ...data, deletedAt: null };
      destStore.set(created.id, created);
      return created;
    });
    mockPrisma.destination.findFirst.mockImplementation(async ({ where }: any) => {
      const found = destStore.get(where.id);
      return found && found.deletedAt === null ? found : null;
    });
    mockPrisma.destination.update.mockImplementation(async ({ where, data }: any) => {
      const existing = destStore.get(where.id);
      const updated = { ...existing, ...data };
      destStore.set(where.id, updated);
      return updated;
    });
    mockPrisma.region.findFirst.mockImplementation(async ({ where }: any) => {
      const found = regionStore.get(where.id);
      if (!found) return null;
      if (where.deletedAt === null) return found.deletedAt === null ? found : null;
      if (where.deletedAt && typeof where.deletedAt === 'object' && 'not' in where.deletedAt) {
        return found.deletedAt !== null ? found : null;
      }
      return found;
    });
    mockPrisma.region.update.mockImplementation(async ({ where, data }: any) => {
      const existing = regionStore.get(where.id) || { id: where.id, slug: 'everest-region-treks' };
      const updated = { ...existing, ...data };
      regionStore.set(where.id, updated);
      return updated;
    });
    mockPrisma.packageDestination.createMany.mockResolvedValue({ count: 1 });
    mockPrisma.seoMetadata.findUnique.mockResolvedValue(null);
    mockPrisma.seoMetadata.create.mockResolvedValue({});
    mockPrisma.seoMetadata.upsert.mockResolvedValue({});
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
  });

  it('public GET /api/v1/destinations returns only published destinations and regions', async () => {
    const res = await request(app).get('/api/v1/destinations');
    expect(res.status).toBe(200);
    expect(res.body.data.destinations).toHaveLength(1);
    expect(res.body.data.destinations[0].slug).toBe('everest-khumbu');
    expect(res.body.data.regions).toHaveLength(1);
  });

  it('creates destination with many-to-many package links and rejects duplicate slugs', async () => {
    const pkgId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const created = await request(app)
      .post('/api/v1/admin/destinations')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        name: 'Gokyo Valley',
        altitudeMaxM: 5357,
        trekkingPackageIds: [pkgId],
      });
    expect(created.status).toBe(201);
    expect(created.body.data.slug).toBe('gokyo-valley');
    expect(mockPrisma.packageDestination.createMany).toHaveBeenCalledTimes(1);

    const dup = await request(app)
      .post('/api/v1/admin/destinations')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ name: 'Everest Khumbu', slug: 'everest-khumbu' });
    expect(dup.status).toBe(409);
  });

  it('updates destinations and regions via PATCH endpoints', async () => {
    const destPatch = await request(app)
      .patch(`/api/v1/admin/destinations/${destId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ name: 'Khumbu Everest Valley', altitudeMaxM: 5545 });
    expect(destPatch.status).toBe(200);
    expect(destPatch.body.data.name).toBe('Khumbu Everest Valley');

    const regPatch = await request(app)
      .patch(`/api/v1/admin/regions/${regionId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        name: 'Everest Himalaya Region',
        shortDescription: 'Updated hub summary.',
        featuredImageId: '22222222-2222-4222-8222-222222222222',
        sectionsData: {
          hero: {
            title: 'Everest Region Treks',
            description: 'Explore the Everest region.',
            primaryCtaLabel: 'Explore Everest Treks ↓',
            primaryCtaHref: '#best-treks',
            secondaryCtaLabel: 'Plan Your Everest Trek',
          },
          comparison: {
            heading: 'Compare Everest Region Treks',
            subtitle: 'Compare terrain and highlights.',
            rows: [
              {
                trekName: 'Everest Base Camp',
                icon: 'mountain',
                experience: 'Classic',
                challengeLevel: 2,
                challengeLabel: 'Moderate to challenging',
                highlights: 'EBC, Kala Patthar, Sherpa culture',
              },
            ],
          },
        },
        seo: {
          metaTitle: 'Everest Region Treks 2026',
          metaDescription: 'Explore Everest Khumbu treks.',
          includeInSitemap: true,
          sitemapPriority: 0.9,
        },
      });
    expect(regPatch.status).toBe(200);
    expect(regPatch.body.data.name).toBe('Everest Himalaya Region');
    expect(regPatch.body.data.featuredImageId).toBe('22222222-2222-4222-8222-222222222222');
    expect(regPatch.body.data.sectionsData.comparison.rows).toHaveLength(1);
    expect(mockPrisma.seoMetadata.upsert).toHaveBeenCalledTimes(1);

    const regGet = await request(app)
      .get(`/api/v1/admin/regions/${regionId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(regGet.status).toBe(200);
    expect(regGet.body.data.slug).toBe('everest-region-treks');
  });

  it('soft-deletes and restores region hubs with destinations:delete permission', async () => {
    const forbidden = await request(app)
      .delete(`/api/v1/admin/regions/${regionId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(forbidden.status).toBe(403);

    const deleted = await request(app)
      .delete(`/api/v1/admin/regions/${regionId}`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(deleted.status).toBe(204);
    expect(regionStore.get(regionId).deletedAt).toBeInstanceOf(Date);
    expect(regionStore.get(regionId).status).toBe(PublicationStatus.ARCHIVED);

    const deletedAgain = await request(app)
      .delete(`/api/v1/admin/regions/${regionId}`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(deletedAgain.status).toBe(404);

    const restored = await request(app)
      .post(`/api/v1/admin/restore/regions/${regionId}`)
      .set('Cookie', `nht_sid=${adminToken}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(restored.status).toBe(200);
    expect(restored.body.data).toMatchObject({ id: regionId, resource: 'regions', restored: true });
    expect(regionStore.get(regionId).deletedAt).toBeNull();
  });
});
