import fs from 'node:fs';
import path from 'node:path';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  trekkingPackage: { findFirst: vi.fn() },
  tourPackage: { findFirst: vi.fn() },
  blogPost: { findFirst: vi.fn() },
  page: { findFirst: vi.fn() },
  faq: { findMany: vi.fn() },
  mediaAsset: { findUnique: vi.fn() },
  seoMetadata: { findUnique: vi.fn() },
  activityLog: { create: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('Admin Render HTML Endpoint (/api/v1/admin/render-html)', () => {
  const app = createApp();
  const fullToken = 'render-full-token-123';
  const fullCsrf = computeCsrfToken('sess-full', 'sec-full');
  const readOnlyToken = 'render-read-token-123';
  const readOnlyCsrf = computeCsrfToken('sess-ro', 'sec-ro');

  const trekId = '11111111-1111-4111-8111-111111111111';
  const tourId = '22222222-2222-4222-8222-222222222222';
  const blogId = '33333333-3333-4333-8333-333333333333';
  const pageId = '44444444-4444-4444-8444-444444444444';

  beforeEach(() => {
    vi.restoreAllMocks();

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(fullToken)) {
        return {
          id: 'sess-full',
          csrfSecret: 'sec-full',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-full',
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
                    { permission: { code: 'packages:update' } },
                    { permission: { code: 'tours:read' } },
                    { permission: { code: 'tours:update' } },
                    { permission: { code: 'blogs:read' } },
                    { permission: { code: 'blogs:update' } },
                    { permission: { code: 'pages:read' } },
                    { permission: { code: 'pages:update' } },
                  ],
                },
              },
            ],
          },
        };
      }
      if (where.sessionTokenHash === sha256Hex(readOnlyToken)) {
        return {
          id: 'sess-ro',
          csrfSecret: 'sec-ro',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-ro',
            email: 'reader@namastehikingtrek.com',
            fullName: 'Reader',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'viewer',
                  rolePermissions: [{ permission: { code: 'packages:read' } }],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.seoMetadata.findUnique.mockResolvedValue(null);
    mockPrisma.faq.findMany.mockResolvedValue([]);
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });

    mockPrisma.trekkingPackage.findFirst.mockResolvedValue({
      id: trekId,
      title: 'Langtang Valley Trek <Test>',
      slug: 'langtang-valley-trek',
      shortDescription: 'Scenic Himalayan valley trek north of Kathmandu.',
      fullDescription: 'First paragraph.\n\nSecond paragraph.',
      durationDays: 11,
      priceAmount: '890.00',
      currency: 'USD',
      difficulty: 'MODERATE',
      maxAltitudeM: 4984,
      bestSeason: 'Spring & Autumn',
      groupSize: '1-10',
      accommodation: 'Teahouses',
      transportation: 'Private Jeep',
      meals: 'B, L, D',
      startPoint: 'Syabrubesi',
      endPoint: 'Syabrubesi',
      altitudeKey: 'langtang',
      weatherKey: 'langtang',
      status: PublicationStatus.PUBLISHED,
      region: { id: 'reg-1', name: 'Langtang Region', slug: 'langtang-region-treks' },
      featuredImage: null,
      itineraries: [{ dayNumber: 1, title: 'Drive to Syabrubesi', description: 'Scenic mountain drive.' }],
      highlights: [{ content: 'Kyanjin Ri: Panoramic Langtang Lirung views' }],
      inclusions: [{ content: 'Licensed Sherpa guide' }],
      exclusions: [{ content: 'International airfare' }],
      galleryImages: [],
      packageDestinations: [],
      faqs: [{ question: 'Do I need permits?', answer: 'Yes, Langtang National Park permit.', category: 'permits', status: 'PUBLISHED' }],
      sectionsData: {
        hero: { regionPill: 'Langtang Region • Classic Valley Trek' },
        practicalDetails: {
          heading: 'Read before you book',
          topics: [{ id: 'permits', title: 'Permits', content: 'Bring <strong>passport</strong> photos.' }],
        },
      },
    });

    mockPrisma.tourPackage.findFirst.mockResolvedValue({
      id: tourId,
      title: 'Kathmandu Cultural Heritage Tour',
      slug: 'kathmandu-cultural-heritage-tour',
      category: 'CULTURAL',
      shortDescription: 'Explore 7 UNESCO monuments in Kathmandu Valley.',
      fullDescription: 'Guided heritage sightseeing across Kathmandu, Patan, and Bhaktapur.',
      durationDays: 4,
      durationLabel: '4 Days / 3 Nights',
      priceAmount: '399.00',
      currency: 'USD',
      difficulty: 'EASY',
      maxAltitudeM: 1420,
      bestSeason: 'Year-Round',
      groupSize: '1-12',
      accommodation: 'Boutique Hotel',
      transportation: 'Private AC Vehicle',
      meals: 'Breakfast',
      status: PublicationStatus.DRAFT,
      region: null,
      featuredImage: null,
      itineraries: [{ dayNumber: 1, title: 'Arrival in Kathmandu', description: 'Airport transfer and welcome.' }],
      highlights: [{ content: 'UNESCO Sites: Visit Pashupatinath and Boudhanath' }],
      inclusions: [{ content: 'Private AC vehicle' }],
      exclusions: [{ content: 'Monument entrance fees' }],
      galleryImages: [],
    });

    mockPrisma.blogPost.findFirst.mockResolvedValue({
      id: blogId,
      title: 'Everest Packing Guide',
      slug: 'everest-packing-guide',
      excerpt: 'Essential gear checklist for high-altitude Everest treks.',
      contentHtmlSanitized: '<p>Pack layered merino wool.</p><script>alert(1)</script>',
      readingTimeMin: 6,
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date('2026-03-01T00:00:00Z'),
      createdAt: new Date('2026-03-01T00:00:00Z'),
      updatedAt: new Date('2026-03-02T00:00:00Z'),
      author: { id: 'u1', fullName: 'Pemba Sherpa', avatarUrl: null },
      category: { id: 'c1', name: 'Gear & Packing', slug: 'gear-and-packing' },
      featuredImage: null,
      postTags: [{ blogTag: { id: 't1', name: 'Everest', slug: 'everest' } }],
      galleryImages: [],
      relatedPosts: [],
    });

    mockPrisma.page.findFirst.mockResolvedValue({
      id: pageId,
      title: 'About Namaste Hiking Trek',
      slug: 'about-us',
      templateKey: 'standard',
      status: PublicationStatus.PUBLISHED,
      sections: [
        {
          sectionKey: 'hero',
          blockType: 'hero_banner',
          heading: 'Local Himalayan Experts',
          subheading: 'Guided safely from Kathmandu since 2012.',
          contentJson: { badge: 'Licensed Agency', ctaText: 'Contact Us', ctaUrl: '/contact.html' },
          sortOrder: 0,
          isVisible: true,
        },
        {
          sectionKey: 'values',
          blockType: 'feature_grid',
          heading: 'Why Travel With Us',
          subheading: null,
          contentJson: { items: [{ title: 'Safety First', description: 'Certified Sherpa leaders <script>bad()</script>' }] },
          sortOrder: 1,
          isVisible: true,
        },
      ],
    });
  });

  it('renders complete static HTML for a trekking package without unresolved tokens', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'trek', entityId: trekId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.relativePath).toBe('treks/langtang-valley-trek/index.html');
    expect(res.body.data.writtenToDisk).toBe(false);
    expect(res.body.data.html).toContain('<!DOCTYPE html>');
    expect(res.body.data.html).toContain('Langtang Valley Trek &lt;Test&gt;');
    expect(res.body.data.html).toContain('index, follow');
    expect(res.body.data.html).not.toMatch(/\{\{[A-Z0-9_]+\}\}/);
  });

  it('renders static HTML for a draft tour package with noindex robots tag', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'tour', entityId: tourId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('tour/kathmandu-cultural-heritage-tour/index.html');
    expect(res.body.data.html).toContain('noindex, nofollow');
    expect(res.body.data.html).toContain('Kathmandu Cultural Heritage Tour');
    expect(res.body.data.html).not.toMatch(/\{\{[A-Z0-9_]+\}\}/);
  });

  it('renders sanitized blog HTML with Article JSON-LD', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'blog', entityId: blogId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('blog/everest-packing-guide/index.html');
    expect(res.body.data.html).toContain('<p>Pack layered merino wool.</p>');
    expect(res.body.data.html).not.toContain('<script>alert(1)</script>');
    expect(res.body.data.html).toContain('"@type": "Article"');
  });

  it('renders structured static page blocks safely with XSS escaping', async () => {
    const res = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'page', entityId: pageId, writeToDisk: false });

    expect(res.status).toBe(200);
    expect(res.body.data.relativePath).toBe('about-us/index.html');
    expect(res.body.data.html).toContain('Local Himalayan Experts');
    expect(res.body.data.html).not.toContain('<script>bad()</script>');
    expect(res.body.data.html).toContain('&lt;script&gt;bad()&lt;/script&gt;');
  });

  it('enforces RBAC read and writeToDisk permissions and writes safely when authorized', async () => {
    const deniedTour = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${readOnlyToken}`)
      .set('X-CSRF-Token', readOnlyCsrf)
      .send({ entityType: 'tour', entityId: tourId, writeToDisk: false });
    expect(deniedTour.status).toBe(403);

    const deniedDisk = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${readOnlyToken}`)
      .set('X-CSRF-Token', readOnlyCsrf)
      .send({ entityType: 'trek', entityId: trekId, writeToDisk: true });
    expect(deniedDisk.status).toBe(403);

    const mkdirSpy = vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined as any);
    const writeSpy = vi.spyOn(fs, 'writeFileSync').mockImplementation(() => undefined);

    const allowedDisk = await request(app)
      .post('/api/v1/admin/render-html')
      .set('Cookie', `nht_sid=${fullToken}`)
      .set('X-CSRF-Token', fullCsrf)
      .send({ entityType: 'blog', entityId: blogId, writeToDisk: true });

    expect(allowedDisk.status).toBe(200);
    expect(allowedDisk.body.data.writtenToDisk).toBe(true);
    expect(mkdirSpy).toHaveBeenCalled();
    expect(writeSpy).toHaveBeenCalledTimes(1);
    const writtenPath = String(writeSpy.mock.calls[0][0]);
    expect(writtenPath.replace(/\\/g, '/')).toContain(path.posix.join('blog', 'everest-packing-guide', 'index.html'));
    expect(mockPrisma.activityLog.create).toHaveBeenCalled();
  });
});
