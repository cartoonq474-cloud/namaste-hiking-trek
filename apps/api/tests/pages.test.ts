import crypto from 'node:crypto';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  page: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
  pageSection: { deleteMany: vi.fn(), createMany: vi.fn(), findMany: vi.fn(), update: vi.fn() },
  seoMetadata: { findUnique: vi.fn(), findMany: vi.fn(), upsert: vi.fn() },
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
    mockPrisma.seoMetadata.findMany.mockResolvedValue([]);
    mockPrisma.seoMetadata.upsert.mockResolvedValue({ id: 'seo-1' });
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
      .send({
        title: 'About Namaste Hiking Trek',
        templateKey: 'company',
        seo: {
          metaTitle: 'About Namaste Hiking Trek',
          metaDescription: 'Meet our licensed local Himalayan guides.',
        },
      });
    expect(metaPatch.status).toBe(200);
    expect(mockPrisma.page.update).toHaveBeenCalled();
    expect(mockPrisma.seoMetadata.upsert).toHaveBeenCalled();
  });

  it('supports extended frontend block types and soft-delete archiving', async () => {
    const res = await request(app)
      .put(`/api/v1/admin/pages/${pageId}/sections`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        sections: [
          {
            sectionKey: 'visa_fees',
            blockType: 'comparison_table',
            heading: 'Official Visa Fees',
            contentJson: { columns: ['Duration', 'Fee'], rows: [['15 Days', '$30']] },
          },
          {
            sectionKey: 'faqs',
            blockType: 'faq_list',
            heading: 'Frequently Asked Questions',
            contentJson: { items: [{ question: 'Can I pay by card?', answer: 'Yes, USD cash or major cards.' }] },
          },
        ],
      });
    expect(res.status).toBe(200);

    const del = await request(app)
      .delete(`/api/v1/admin/pages/${pageId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(del.status).toBe(200);
    expect(del.body.data.deleted).toBe(true);
  });

  it('supports team/<slug> leader & guide profile pages for creation and public fetch', async () => {
    mockPrisma.page.findUnique.mockResolvedValueOnce(null);
    mockPrisma.page.create.mockResolvedValueOnce({
      id: pageId,
      title: 'Lal Gurung',
      slug: 'team/lal-gurung',
      templateKey: 'guide_profile',
      status: PublicationStatus.PUBLISHED,
    });

    const created = await request(app)
      .post('/api/v1/admin/pages')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        title: 'Lal Gurung',
        slug: 'team/lal-gurung',
        templateKey: 'guide_profile',
        status: PublicationStatus.PUBLISHED,
        sections: [
          {
            sectionKey: 'hero',
            blockType: 'hero_banner',
            heading: 'Lal Gurung',
            contentJson: { layoutStyle: 'guide_profile_hero', name: 'Lal Gurung', role: 'Founder' },
          },
        ],
      });
    expect(created.status).toBe(201);
    expect(created.body.data.slug).toBe('team/lal-gurung');

    mockPrisma.page.findFirst.mockResolvedValueOnce({
      id: pageId,
      title: 'Lal Gurung',
      slug: 'team/lal-gurung',
      templateKey: 'guide_profile',
      status: PublicationStatus.PUBLISHED,
      sections: [],
    });

    const pub = await request(app).get('/api/v1/pages/team/lal-gurung');
    expect(pub.status).toBe(200);
    expect(pub.body.data.slug).toBe('team/lal-gurung');
  });

  it('syncs a guide profile card onto and off the main /team page', async () => {
    const teamPageId = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
    mockPrisma.pageSection.update.mockResolvedValue({ id: 'sec-guides' });

    mockPrisma.page.findFirst
      .mockResolvedValueOnce({
        id: pageId,
        title: 'Pemba Sherpa',
        slug: 'team/pemba-sherpa',
        templateKey: 'guide_profile',
        status: PublicationStatus.PUBLISHED,
        sections: [
          {
            id: 'h1',
            sectionKey: 'hero',
            blockType: 'hero_banner',
            contentJson: {
              layoutStyle: 'guide_profile_hero',
              name: 'Pemba Sherpa',
              role: 'Adventure Mountain Guide',
              teamGroup: 'guides',
              photoUrl: 'images/team/pemba-sherpa.avif',
              quote: 'Safe trails above all.',
              fastFacts: [{ value: '10+ Years', label: 'Experience' }],
            },
          },
          {
            id: 'b1',
            sectionKey: 'bio-details',
            blockType: 'text_block',
            contentJson: {
              layoutStyle: 'guide_profile_bio_details',
              paragraphs: ['Veteran Khumbu mountain guide.'],
              sidebar: {
                role: 'Adventure Mountain Guide',
                homeDistrict: 'Solukhumbu, Nepal',
                languages: 'English, Nepali, Sherpa',
                qualifications: 'NATHM Licensed',
              },
            },
          },
        ],
      })
      .mockResolvedValueOnce({
        id: teamPageId,
        title: 'Meet Our Team',
        slug: 'team',
        status: PublicationStatus.PUBLISHED,
        sections: [
          {
            id: 'sec-guides',
            sectionKey: 'guides-section',
            blockType: 'team_list',
            contentJson: { layoutStyle: 'team_guides_grid', members: [] },
          },
        ],
      });

    const addRes = await request(app)
      .post(`/api/v1/admin/pages/${pageId}/sync-to-team`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ action: 'add', targetGroup: 'guides', badgeLabel: 'Khumbu Native' });

    expect(addRes.status).toBe(200);
    expect(addRes.body.data.listed).toBe(true);
    expect(addRes.body.data.section).toBe('guides');
    expect(mockPrisma.pageSection.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'sec-guides' },
        data: expect.objectContaining({
          contentJson: expect.objectContaining({
            members: expect.arrayContaining([
              expect.objectContaining({
                name: 'Pemba Sherpa',
                profileUrl: 'team/pemba-sherpa',
                badgeLabel: 'Khumbu Native',
              }),
            ]),
          }),
        }),
      })
    );
  });
});
