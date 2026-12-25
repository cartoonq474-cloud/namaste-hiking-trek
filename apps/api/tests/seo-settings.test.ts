import crypto from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  seoMetadata: { findMany: vi.fn(), upsert: vi.fn() },
  redirect: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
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

  beforeEach(() => {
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
    mockPrisma.redirect.findMany.mockResolvedValue([
      { sourcePath: '/trek/everest-base-camp-trek/', destinationPath: '/treks/everest-base-camp-trek/', redirectType: 'PERMANENT_301' },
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
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
  });

  it('serves public site-config with public settings and active redirects', async () => {
    const res = await request(app).get('/api/v1/site-config');
    expect(res.status).toBe(200);
    expect(res.body.data.settings['brand.contact']).toEqual({ email: 'info@namastehikingtrek.com' });
    expect(res.body.data.redirects).toHaveLength(1);
  });

  it('prevents self-redirect loops and creates valid 301 redirects', async () => {
    const loop = await request(app)
      .post('/api/v1/admin/seo/redirects')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ sourcePath: '/treks/ebc/', destinationPath: '/treks/ebc/' });
    expect(loop.status).toBe(400);

    const ok = await request(app)
      .post('/api/v1/admin/seo/redirects')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ sourcePath: '/trek/ebc/', destinationPath: '/treks/everest-base-camp-trek/' });
    expect(ok.status).toBe(201);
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
