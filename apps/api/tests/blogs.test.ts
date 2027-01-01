import crypto from 'node:crypto';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';
import { sanitizeRichHtml } from '../src/utils/sanitize';

const { blogsStore, mockPrisma } = vi.hoisted(() => {
  const _store = new Map<string, any>();
  const _mock: any = {
    session: { findUnique: vi.fn(), update: vi.fn() },
    blogPost: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    blogPostTag: { createMany: vi.fn(), deleteMany: vi.fn() },
    blogRelatedPost: { createMany: vi.fn() },
    seoMetadata: { findUnique: vi.fn(), create: vi.fn(), upsert: vi.fn() },
    activityLog: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  return { blogsStore: _store, mockPrisma: _mock };
});

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E08 Blog Management & XSS Sanitization', () => {
  const app = createApp();
  const editorToken = 'blog-editor-token-123';
  const editorCsrf = computeCsrfToken('sess-be', 'sec-be');

  const blogId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const explicitBlogId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
  const newsId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

  function matchesBlogWhere(row: any, where: any): boolean {
    if (!where) return true;
    if (where.deletedAt === null && row.deletedAt !== null) return false;
    if (where.id?.notIn && where.id.notIn.includes(row.id)) return false;
    if (where.id && typeof where.id === 'string' && row.id !== where.id) return false;
    if (where.slug && row.slug !== where.slug) return false;
    if (where.status && row.status !== where.status) return false;
    if (where.OR) {
      const ok = where.OR.some((clause: any) => matchesBlogWhere(row, clause));
      if (!ok) return false;
    }
    if (where.contentJson?.path?.[0] === 'postType') {
      const rowPostType =
        row.contentJson && typeof row.contentJson === 'object' && !Array.isArray(row.contentJson)
          ? row.contentJson.postType
          : undefined;
      if (rowPostType !== where.contentJson.equals) return false;
    }
    if (where.NOT) {
      if (matchesBlogWhere(row, where.NOT)) return false;
    }
    return true;
  }

  beforeEach(() => {
    blogsStore.clear();
    blogsStore.set(blogId, {
      id: blogId,
      title: 'Everest vs Annapurna Guide',
      slug: 'everest-vs-annapurna-guide',
      contentJson: { schemaVersion: 2, editorMode: 'editorial' },
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date(),
      deletedAt: null,
      relatedPosts: [],
    });

    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(editorToken)) {
        return {
          id: 'sess-be',
          csrfSecret: 'sec-be',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-be',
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
                    { permission: { code: 'blogs:read' } },
                    { permission: { code: 'blogs:create' } },
                    { permission: { code: 'blogs:update' } },
                    { permission: { code: 'blogs:publish' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.blogPost.findMany.mockImplementation(async ({ where }: any) =>
      Array.from(blogsStore.values()).filter((p) => matchesBlogWhere(p, where))
    );
    mockPrisma.blogPost.count.mockImplementation(async ({ where }: any) =>
      Array.from(blogsStore.values()).filter((p) => matchesBlogWhere(p, where)).length
    );
    mockPrisma.blogPost.findUnique.mockImplementation(async ({ where }: any) => {
      for (const b of blogsStore.values()) if (b.slug === where.slug) return b;
      return null;
    });
    mockPrisma.blogPost.create.mockImplementation(async ({ data }: any) => {
      const created = { id: crypto.randomUUID(), ...data, deletedAt: null };
      blogsStore.set(created.id, created);
      return created;
    });
    mockPrisma.blogPost.findFirst.mockImplementation(async ({ where }: any) => {
      for (const b of blogsStore.values()) {
        if (matchesBlogWhere(b, where)) return b;
      }
      return null;
    });
    mockPrisma.blogPost.update.mockImplementation(async ({ where, data }: any) => {
      const existing = blogsStore.get(where.id);
      const updated = { ...existing, ...data };
      blogsStore.set(where.id, updated);
      return updated;
    });
    mockPrisma.seoMetadata.findUnique.mockResolvedValue(null);
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
  });

  it('strips scripts, inline event handlers, and javascript: URIs while keeping safe article HTML', () => {
    const dirty =
      '<h2>Packing Tips</h2><p onclick="alert(1)">Bring warm layers.</p><script>stealCookies()</script><a href="javascript:evil()">Click</a><img src="https://res.cloudinary.com/demo/image.jpg" onerror="xss()" />';
    const clean = sanitizeRichHtml(dirty);
    expect(clean).toContain('<h2>Packing Tips</h2>');
    expect(clean).toContain('Bring warm layers.');
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
  });

  it('creates sanitized blog post via POST /api/v1/admin/blogs and enforces slug uniqueness', async () => {
    const res = await request(app)
      .post('/api/v1/admin/blogs')
      .set('Cookie', `nht_sid=${editorToken}`)
      .set('X-CSRF-Token', editorCsrf)
      .send({
        title: 'How to Prevent Altitude Sickness',
        contentHtml: '<p>Climb high, sleep low.</p><script>alert("xss")</script>',
        status: 'DRAFT',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe('how-to-prevent-altitude-sickness');
    expect(res.body.data.contentHtmlSanitized).not.toContain('<script>');

    const dup = await request(app)
      .post('/api/v1/admin/blogs')
      .set('Cookie', `nht_sid=${editorToken}`)
      .set('X-CSRF-Token', editorCsrf)
      .send({
        title: 'Duplicate Guide',
        slug: 'everest-vs-annapurna-guide',
        contentHtml: '<p>Duplicate slug article content.</p>',
      });
    expect(dup.status).toBe(409);
  });

  it('updates blog post via PATCH /api/v1/admin/blogs/:id with sanitized HTML', async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/blogs/${blogId}`)
      .set('Cookie', `nht_sid=${editorToken}`)
      .set('X-CSRF-Token', editorCsrf)
      .send({
        title: 'Everest vs Annapurna Updated Guide',
        contentHtml: '<p>Updated trail notes.</p><script>bad()</script>',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Everest vs Annapurna Updated Guide');
    expect(res.body.data.contentHtmlSanitized).toContain('Updated trail notes.');
    expect(res.body.data.contentHtmlSanitized).not.toContain('<script>');
  });

  it('creates a structured editorial blog post using contentJson without requiring long contentHtml', async () => {
    const res = await request(app)
      .post('/api/v1/admin/blogs')
      .set('Cookie', `nht_sid=${editorToken}`)
      .set('X-CSRF-Token', editorCsrf)
      .send({
        title: 'Manaslu Circuit Permit Guide',
        status: 'DRAFT',
        contentJson: {
          schemaVersion: 2,
          editorMode: 'editorial',
          lead: 'Everything you need to know about Manaslu RAP, MCAP, and licensed guide rules.',
          keyTakeaways: {
            enabled: true,
            title: 'Key Takeaways',
            items: ['Two trekkers minimum with a licensed guide.'],
          },
          sections: [
            {
              id: 'permits',
              title: 'Required Permits',
              blocks: [{ type: 'paragraph', html: 'Manaslu requires RAP, MCAP, and ACAP.' }],
            },
          ],
        },
      });

    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe('manaslu-circuit-permit-guide');
    expect(res.body.data.contentJson.schemaVersion).toBe(2);
    expect(res.body.data.readingTimeMin).toBeGreaterThanOrEqual(1);
  });

  describe('Blog vs News postType separation', () => {
    beforeEach(() => {
      blogsStore.set(explicitBlogId, {
        id: explicitBlogId,
        title: 'Manaslu Packing Guide',
        slug: 'manaslu-packing-guide',
        contentJson: { schemaVersion: 2, postType: 'blog' },
        status: PublicationStatus.PUBLISHED,
        publishedAt: new Date(),
        deletedAt: null,
        relatedPosts: [],
      });
      blogsStore.set(newsId, {
        id: newsId,
        title: 'Spring 2027 Fixed Departures Open',
        slug: 'spring-2027-fixed-departures-everest-annapurna-manaslu',
        contentJson: { schemaVersion: 2, postType: 'news' },
        status: PublicationStatus.PUBLISHED,
        publishedAt: new Date(),
        deletedAt: null,
        relatedPosts: [],
      });
    });

    it('GET /api/v1/blogs returns legacy and explicit blog posts while excluding news posts', async () => {
      const res = await request(app).get('/api/v1/blogs?limit=100');
      expect(res.status).toBe(200);
      const slugs = res.body.data.map((p: any) => p.slug);
      expect(slugs).toContain('everest-vs-annapurna-guide');
      expect(slugs).toContain('manaslu-packing-guide');
      expect(slugs).not.toContain('spring-2027-fixed-departures-everest-annapurna-manaslu');
    });

    it('GET /api/v1/blogs?postType=blog includes legacy blog posts and excludes news posts', async () => {
      const res = await request(app).get('/api/v1/blogs?postType=blog&limit=100');
      expect(res.status).toBe(200);
      const slugs = res.body.data.map((p: any) => p.slug);
      expect(slugs).toContain('everest-vs-annapurna-guide');
      expect(slugs).toContain('manaslu-packing-guide');
      expect(slugs).not.toContain('spring-2027-fixed-departures-everest-annapurna-manaslu');
    });

    it('GET /api/v1/blogs?postType=all returns both blog and news posts', async () => {
      const res = await request(app).get('/api/v1/blogs?postType=all&limit=100');
      expect(res.status).toBe(200);
      const slugs = res.body.data.map((p: any) => p.slug);
      expect(slugs).toContain('everest-vs-annapurna-guide');
      expect(slugs).toContain('manaslu-packing-guide');
      expect(slugs).toContain('spring-2027-fixed-departures-everest-annapurna-manaslu');
    });

    it('GET /api/v1/news returns only news posts', async () => {
      const res = await request(app).get('/api/v1/news?limit=100');
      expect(res.status).toBe(200);
      const slugs = res.body.data.map((p: any) => p.slug);
      expect(slugs).toEqual(['spring-2027-fixed-departures-everest-annapurna-manaslu']);
    });

    it('enforces postType on single-slug GET /api/v1/blogs/:slug and GET /api/v1/news/:slug', async () => {
      const newsOnBlog = await request(app).get(
        '/api/v1/blogs/spring-2027-fixed-departures-everest-annapurna-manaslu'
      );
      expect(newsOnBlog.status).toBe(404);
      expect(newsOnBlog.body.error.code).toBe('BLOG_NOT_FOUND');

      const newsOnNews = await request(app).get(
        '/api/v1/news/spring-2027-fixed-departures-everest-annapurna-manaslu'
      );
      expect(newsOnNews.status).toBe(200);
      expect(newsOnNews.body.data.postType).toBe('news');

      const blogOnNews = await request(app).get('/api/v1/news/everest-vs-annapurna-guide');
      expect(blogOnNews.status).toBe(404);
      expect(blogOnNews.body.error.code).toBe('NEWS_NOT_FOUND');

      const blogOnBlog = await request(app).get('/api/v1/blogs/everest-vs-annapurna-guide');
      expect(blogOnBlog.status).toBe(200);
      expect(blogOnBlog.body.data.postType).toBe('blog');
    });

    it('filters GET /api/v1/admin/blogs by postType without dropping legacy blog posts', async () => {
      const blogsRes = await request(app)
        .get('/api/v1/admin/blogs?postType=blog&limit=100')
        .set('Cookie', `nht_sid=${editorToken}`);
      expect(blogsRes.status).toBe(200);
      const blogSlugs = blogsRes.body.data.map((p: any) => p.slug);
      expect(blogSlugs).toContain('everest-vs-annapurna-guide');
      expect(blogSlugs).toContain('manaslu-packing-guide');
      expect(blogSlugs).not.toContain('spring-2027-fixed-departures-everest-annapurna-manaslu');

      const newsRes = await request(app)
        .get('/api/v1/admin/blogs?postType=news&limit=100')
        .set('Cookie', `nht_sid=${editorToken}`);
      expect(newsRes.status).toBe(200);
      const newsSlugs = newsRes.body.data.map((p: any) => p.slug);
      expect(newsSlugs).toEqual(['spring-2027-fixed-departures-everest-annapurna-manaslu']);
    });
  });
});
