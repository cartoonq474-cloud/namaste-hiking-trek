import crypto from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  seoMetadata: { findMany: vi.fn(), findUnique: vi.fn(), upsert: vi.fn(), delete: vi.fn() },
  trekkingPackage: { findMany: vi.fn() },
  tourPackage: { findMany: vi.fn() },
  region: { findMany: vi.fn() },
  destination: { findMany: vi.fn() },
  blogPost: { findMany: vi.fn() },
  page: { findMany: vi.fn() },
  redirect: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
  },
  siteSetting: { findMany: vi.fn(), upsert: vi.fn() },
  navigationMenu: { findMany: vi.fn() },
  activityLog: { create: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E14 SEO, Redirects & Site Settings API', () => {
  const app = createApp();
  const token = 'seo-admin-token-123';
  const csrf = computeCsrfToken('sess-sa', 'sec-sa');
  const redirectId = '33333333-3333-4333-8333-333333333333';
  const redirectId2 = '44444444-4444-4444-8444-444444444444';
  const trekId1 = '11111111-1111-4111-8111-111111111111';
  const trekId2 = '22222222-2222-4222-8222-222222222222';
  const orphanId = '99999999-9999-4999-8999-999999999999';

  beforeEach(() => {
    vi.clearAllMocks();

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(token)) {
        return {
          id: 'sess-sa',
          csrfSecret: 'sec-sa',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'u-sa',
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
                    { permission: { code: 'seo:read' } },
                    { permission: { code: 'seo:manage' } },
                    { permission: { code: 'settings:read' } },
                    { permission: { code: 'settings:manage' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.siteSetting.findMany.mockResolvedValue([
      { key: 'brand.contact', group: 'general', isPublic: true, valueJson: { email: 'info@namastehikingtrek.com' } },
    ]);
    mockPrisma.navigationMenu.findMany.mockResolvedValue([]);
    mockPrisma.trekkingPackage.findMany.mockResolvedValue([
      {
        id: trekId1,
        title: 'Everest Base Camp Trek',
        slug: 'everest-base-camp-trek',
        shortDescription: 'Classic 14-day trek to Everest Base Camp.',
        status: 'PUBLISHED',
        updatedAt: new Date(),
        featuredImage: { secureUrl: 'https://cdn.example.com/ebc.jpg' },
      },
      {
        id: trekId2,
        title: 'Annapurna Circuit Trek',
        slug: 'annapurna-circuit-trek',
        shortDescription: 'Iconic Thorong La pass circuit.',
        status: 'PUBLISHED',
        updatedAt: new Date(),
        featuredImage: null,
      },
    ]);
    mockPrisma.tourPackage.findMany.mockResolvedValue([]);
    mockPrisma.region.findMany.mockResolvedValue([]);
    mockPrisma.destination.findMany.mockResolvedValue([]);
    mockPrisma.blogPost.findMany.mockResolvedValue([]);
    mockPrisma.page.findMany.mockResolvedValue([]);

    mockPrisma.seoMetadata.findMany.mockResolvedValue([
      {
        id: 'seo-1',
        entityType: 'TREKKING_PACKAGE',
        entityId: trekId1,
        metaTitle: 'Everest Base Camp Trek 14 Days | Namaste Hiking Trek',
        metaDescription:
          'Trek to Everest Base Camp with licensed local Sherpa guides. Transparent itinerary, teahouse lodges, and Lukla flights included.',
        canonicalUrl: null,
        robotsDirective: 'index,follow',
        ogTitle: null,
        ogDescription: null,
        ogImageId: null,
        ogImage: null,
        includeInSitemap: true,
        sitemapPriority: 0.8,
        updatedAt: new Date(),
      },
      {
        id: 'seo-orphan',
        entityType: 'BLOG_POST',
        entityId: orphanId,
        metaTitle: 'Deleted post',
        metaDescription: null,
        canonicalUrl: null,
        robotsDirective: 'index,follow',
        ogTitle: null,
        ogDescription: null,
        ogImageId: null,
        ogImage: null,
        includeInSitemap: true,
        sitemapPriority: 0.6,
        updatedAt: new Date(),
      },
    ]);
    mockPrisma.seoMetadata.findUnique.mockImplementation(async ({ where }: any) => {
      if (where?.entityType_entityId?.entityId === trekId1) {
        return { id: 'seo-1', entityType: 'TREKKING_PACKAGE', entityId: trekId1 };
      }
      return null;
    });
    mockPrisma.seoMetadata.delete.mockResolvedValue({ id: 'seo-1' });

    mockPrisma.redirect.findMany.mockResolvedValue([
      {
        id: redirectId,
        sourcePath: '/trek/ebc/',
        destinationPath: '/treks/everest-base-camp-trek/',
        redirectType: 'PERMANENT_301',
        isActive: true,
        hitCount: 42,
      },
    ]);
    mockPrisma.redirect.findUnique.mockImplementation(async ({ where }: any) => {
      if (where?.id === redirectId) {
        return {
          id: redirectId,
          sourcePath: '/trek/ebc/',
          destinationPath: '/treks/everest-base-camp-trek/',
          redirectType: 'PERMANENT_301',
          isActive: true,
        };
      }
      return null;
    });
    mockPrisma.redirect.create.mockImplementation(async ({ data }: any) => ({ id: crypto.randomUUID(), ...data }));
    mockPrisma.redirect.update.mockImplementation(async ({ where, data }: any) => ({ id: where.id, ...data }));
    mockPrisma.redirect.updateMany.mockResolvedValue({ count: 2 });
    mockPrisma.redirect.delete.mockResolvedValue({ id: redirectId });
    mockPrisma.redirect.deleteMany.mockResolvedValue({ count: 2 });
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
  });

  it('serves public site-config with public settings and active redirects', async () => {
    const res = await request(app).get('/api/v1/site-config');
    expect(res.status).toBe(200);
    expect(res.body.data.settings['brand.contact']).toEqual({ email: 'info@namastehikingtrek.com' });
    expect(res.body.data.redirects).toHaveLength(1);
  });

  it('returns site-wide SEO audit with health summary, missing SEO, and orphaned records', async () => {
    const res = await request(app)
      .get('/api/v1/admin/seo/audit')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);

    expect(res.status).toBe(200);
    expect(res.body.data.summary.totalPages).toBe(2);
    expect(res.body.data.summary.healthyCount).toBe(1);
    expect(res.body.data.summary.missingSeoCount).toBe(1);
    expect(res.body.data.summary.orphanedCount).toBe(1);
    expect(res.body.data.summary.healthScore).toBe(50);
    expect(res.body.data.orphanedSeo).toHaveLength(1);
    expect(res.body.data.orphanedSeo[0].entityId).toBe(orphanId);
  });

  it('resets custom SEO metadata via DELETE and keeps DELETE /redirects/:id working', async () => {
    const delSeo = await request(app)
      .delete(`/api/v1/admin/seo/TREKKING_PACKAGE/${trekId1}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(delSeo.status).toBe(204);
    expect(mockPrisma.seoMetadata.delete).toHaveBeenCalledTimes(1);

    const delRedirect = await request(app)
      .delete(`/api/v1/admin/seo/redirects/${redirectId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(delRedirect.status).toBe(204);
    expect(mockPrisma.redirect.delete).toHaveBeenCalledWith({ where: { id: redirectId } });
  });

  it('prevents self-redirect loops, circular loops, and creates valid 301 redirects', async () => {
    const loop = await request(app)
      .post('/api/v1/admin/seo/redirects')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ sourcePath: '/treks/ebc/', destinationPath: '/treks/ebc/' });
    expect(loop.status).toBe(400);

    // Reverse of existing /trek/ebc/ -> /treks/everest-base-camp-trek/ creates a circular loop
    const circular = await request(app)
      .post('/api/v1/admin/seo/redirects')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ sourcePath: '/treks/everest-base-camp-trek/', destinationPath: '/trek/ebc/' });
    expect(circular.status).toBe(409);

    const ok = await request(app)
      .post('/api/v1/admin/seo/redirects')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ sourcePath: '/old-abc/', destinationPath: '/treks/annapurna-circuit-trek/' });
    expect(ok.status).toBe(201);
  });

  it('annotates redirect chains and supports bulk redirect actions', async () => {
    mockPrisma.redirect.findMany.mockResolvedValueOnce([
      {
        id: redirectId,
        sourcePath: '/old-a',
        destinationPath: '/old-b',
        redirectType: 'PERMANENT_301',
        isActive: true,
        hitCount: 5,
      },
      {
        id: redirectId2,
        sourcePath: '/old-b',
        destinationPath: '/treks/everest-base-camp-trek/',
        redirectType: 'PERMANENT_301',
        isActive: true,
        hitCount: 12,
      },
    ]);

    const listRes = await request(app)
      .get('/api/v1/admin/seo/redirects')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data[0].chainDepth).toBe(1);
    expect(listRes.body.data[0].finalDestination).toBe('/treks/everest-base-camp-trek/');

    const bulkRes = await request(app)
      .post('/api/v1/admin/seo/redirects/bulk')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ ids: [redirectId, redirectId2], action: 'pause' });
    expect(bulkRes.status).toBe(200);
    expect(bulkRes.body.data).toEqual({ action: 'pause', count: 2 });
  });

  it('updates redirects via PATCH and blocks self-redirect loops', async () => {
    const loop = await request(app)
      .patch(`/api/v1/admin/seo/redirects/${redirectId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ sourcePath: '/treks/ebc/', destinationPath: '/treks/ebc/' });
    expect(loop.status).toBe(400);

    const updated = await request(app)
      .patch(`/api/v1/admin/seo/redirects/${redirectId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ destinationPath: '/treks/ebc-classic/', isActive: false });
    expect(updated.status).toBe(200);
    expect(updated.body.data.destinationPath).toBe('/treks/ebc-classic/');
    expect(updated.body.data.isActive).toBe(false);
  });
});
