import crypto from 'node:crypto';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  page: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
  pageSection: { deleteMany: vi.fn(), createMany: vi.fn(), findMany: vi.fn() },
  seoMetadata: { findUnique: vi.fn() },
  activityLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E09 Static Page Management (Structured Blocks)', () => {
  const app = createApp();
  const token = 'page-mgr-token-123';
  const csrf = computeCsrfToken('sess-pm', 'sec-pm');
  const pageId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';

  beforeEach(() => {
    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(token)) {
        return {
          id: 'sess-pm',
          csrfSecret: 'sec-pm',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-pm',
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
                    { permission: { code: 'pages:read' } },
                    { permission: { code: 'pages:update' } },
                    { permission: { code: 'pages:publish' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'About Us',
      slug: 'about-us',
      status: PublicationStatus.PUBLISHED,
      sections: [{ id: 's1', sectionKey: 'hero', blockType: 'hero_banner', isVisible: true }],
    });
    mockPrisma.seoMetadata.findUnique.mockResolvedValue(null);
    mockPrisma.pageSection.deleteMany.mockResolvedValue({ count: 1 });
    mockPrisma.pageSection.createMany.mockResolvedValue({ count: 1 });
    mockPrisma.pageSection.findMany.mockResolvedValue([
      { id: crypto.randomUUID(), sectionKey: 'mission', blockType: 'text_block', heading: 'Our Mission' },
    ]);
    mockPrisma.page.update.mockResolvedValue({ id: pageId });
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
  });

  it('rejects unrestricted HTML / script injection and invalid block types', async () => {
    const badBlock = await request(app)
      .put(`/api/v1/admin/pages/${pageId}/sections`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        sections: [{ sectionKey: 'x', blockType: 'raw_html', contentJson: { html: '<script>evil()</script>' } }],
      });
    expect(badBlock.status).toBe(400);

    const scriptInJson = await request(app)
      .put(`/api/v1/admin/pages/${pageId}/sections`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        sections: [{ sectionKey: 'mission', blockType: 'text_block', contentJson: { body: '<script>alert(1)</script>' } }],
      });
    expect(scriptInJson.status).toBe(400);
  });

  it('saves valid structured blocks and serves published pages publicly', async () => {
    const ok = await request(app)
      .put(`/api/v1/admin/pages/${pageId}/sections`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        sections: [
          {
            sectionKey: 'mission',
            blockType: 'text_block',
            heading: 'Our Mission',
            contentJson: { body: 'Ethical, locally-guided Himalayan trekking.' },
          },
        ],
      });
    expect(ok.status).toBe(200);
    expect(ok.body.data).toHaveLength(1);

    const pub = await request(app).get('/api/v1/pages/about-us');
    expect(pub.status).toBe(200);
    expect(pub.body.data.slug).toBe('about-us');

    const metaPatch = await request(app)
      .patch(`/api/v1/admin/pages/${pageId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ title: 'About Namaste Hiking Trek', templateKey: 'about' });
    expect(metaPatch.status).toBe(200);
    expect(mockPrisma.page.update).toHaveBeenCalled();
  });
});
