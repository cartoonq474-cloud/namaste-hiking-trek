import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  trekkingPackage: { findFirst: vi.fn() },
  tourPackage: { findFirst: vi.fn() },
  blogPost: { findFirst: vi.fn() },
  page: { findFirst: vi.fn() },
  region: { findFirst: vi.fn() },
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

describe('Live HTML Blog vs News route separation (/live-html)', () => {
  const app = createApp();
  const updatedAt = new Date('2027-01-01T10:56:00.000Z');

  const newsRecord = {
    id: 'b532f5fd-1733-480a-9020-fe16410e004f',
    title: 'Spring 2027 Fixed Departures Open for Everest, Annapurna & Manaslu',
    slug: 'spring-2027-fixed-departures-everest-annapurna-manaslu',
    excerpt: 'Small-group departure windows for March–May 2027.',
    status: PublicationStatus.PUBLISHED,
    readingTimeMin: 4,
    isFeatured: false,
    publishedAt: updatedAt,
    updatedAt,
    deletedAt: null,
    contentHtmlSanitized: '<p>Spring 2027 fixed departures are now open.</p>',
    contentJson: {
      schemaVersion: 2,
      editorMode: 'editorial',
      postType: 'news',
      lead: 'Small-group departure windows for March–May 2027.',
      sections: [
        {
          id: 'overview',
          title: 'Overview',
          blocks: [{ type: 'paragraph', html: 'Departure dates across Everest, Annapurna, and Manaslu.' }],
        },
      ],
    },
    author: { id: 'author-1', fullName: 'Namaste Hiking Trek Team', avatarUrl: null },
    category: { id: 'cat-news', name: 'Seasonal Updates', slug: 'seasonal-updates' },
    featuredImage: null,
    postTags: [],
    galleryImages: [],
    relatedPosts: [],
  };

  const legacyBlogRecord = {
    id: '6b09f311-fd5e-490b-90a3-679f722c7b69',
    title: 'Everest Base Camp vs Annapurna Circuit',
    slug: 'everest-base-camp-vs-annapurna-circuit',
    excerpt: 'Compare Nepal’s two most iconic Himalayan treks.',
    status: PublicationStatus.PUBLISHED,
    readingTimeMin: 7,
    isFeatured: true,
    publishedAt: updatedAt,
    updatedAt,
    deletedAt: null,
    contentHtmlSanitized: '<p>Comparing Everest Base Camp and Annapurna Circuit.</p>',
    contentJson: {
      schemaVersion: 2,
      editorMode: 'editorial',
      lead: 'Compare Nepal’s two most iconic Himalayan treks.',
      sections: [
        {
          id: 'comparison',
          title: 'Route Comparison',
          blocks: [{ type: 'paragraph', html: 'Scenery, altitude, and pacing differences.' }],
        },
      ],
    },
    author: { id: 'author-1', fullName: 'Namaste Hiking Trek Team', avatarUrl: null },
    category: { id: 'cat-blog', name: 'Route Comparisons', slug: 'route-comparisons' },
    featuredImage: null,
    postTags: [],
    galleryImages: [],
    relatedPosts: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.seoMetadata.findUnique.mockResolvedValue(null);
    mockPrisma.faq.findMany.mockResolvedValue([]);
    mockPrisma.mediaAsset.findUnique.mockResolvedValue(null);
  });

  it('returns 404 when a news post is requested under /blog/:slug', async () => {
    mockPrisma.blogPost.findFirst.mockResolvedValue(newsRecord);

    const res = await request(app).get(
      '/live-html?path=/blog/spring-2027-fixed-departures-everest-annapurna-manaslu'
    );

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('LIVE_PAGE_NOT_FOUND');
  });

  it('returns 200 with /news/ canonical when a news post is requested under /news/:slug', async () => {
    mockPrisma.blogPost.findFirst.mockResolvedValue(newsRecord);

    const res = await request(app).get(
      '/live-html?path=/news/spring-2027-fixed-departures-everest-annapurna-manaslu'
    );

    expect(res.status).toBe(200);
    expect(res.text).toContain(
      'rel="canonical" href="https://namastehikingtrek.com/news/spring-2027-fixed-departures-everest-annapurna-manaslu"'
    );
  });

  it('returns 404 when a legacy blog post is requested under /news/:slug', async () => {
    mockPrisma.blogPost.findFirst.mockResolvedValue(legacyBlogRecord);

    const res = await request(app).get(
      '/live-html?path=/news/everest-base-camp-vs-annapurna-circuit'
    );

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('LIVE_PAGE_NOT_FOUND');
  });

  it('returns 200 with /blog/ canonical when a legacy blog post is requested under /blog/:slug', async () => {
    mockPrisma.blogPost.findFirst.mockResolvedValue(legacyBlogRecord);

    const res = await request(app).get(
      '/live-html?path=/blog/everest-base-camp-vs-annapurna-circuit'
    );

    expect(res.status).toBe(200);
    expect(res.text).toContain(
      'rel="canonical" href="https://namastehikingtrek.com/blog/everest-base-camp-vs-annapurna-circuit"'
    );
  });
});
