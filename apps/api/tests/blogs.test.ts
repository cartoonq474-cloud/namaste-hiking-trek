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

  beforeEach(() => {
    blogsStore.clear();
    blogsStore.set(blogId, {
      id: blogId,
      title: 'Everest vs Annapurna Guide',
      slug: 'everest-vs-annapurna-guide',
      status: PublicationStatus.PUBLISHED,
      publishedAt: new Date(),
      deletedAt: null,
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

    mockPrisma.blogPost.findMany.mockImplementation(async () =>
      Array.from(blogsStore.values()).filter((p) => p.status === PublicationStatus.PUBLISHED && !p.deletedAt)
    );
    mockPrisma.blogPost.count.mockImplementation(async () =>
      Array.from(blogsStore.values()).filter((p) => p.status === PublicationStatus.PUBLISHED && !p.deletedAt).length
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
      const found = blogsStore.get(where.id);
      return found && !found.deletedAt ? found : null;
    });
    mockPrisma.blogPost.update.mockImplementation(async ({ where, data }: any) => {
      const existing = blogsStore.get(where.id);
      const updated = { ...existing, ...data };
      blogsStore.set(where.id, updated);
      return updated;
    });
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
});
