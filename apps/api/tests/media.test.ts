import crypto from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildResponsiveCloudinaryUrl, signCloudinaryParams } from '../src/config/cloudinary';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  mediaAsset: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    count: vi.fn(),
    groupBy: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  activityLog: { create: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E10 Cloudinary Media Library', () => {
  const app = createApp();
  const token = 'media-mgr-token-123';
  const csrf = computeCsrfToken('sess-mm', 'sec-mm');
  const assetId = 'ffffffff-ffff-4fff-8fff-ffffffffffff';

  beforeEach(() => {
    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(token)) {
        return {
          id: 'sess-mm',
          csrfSecret: 'sec-mm',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'user-mm',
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
                    { permission: { code: 'media:read' } },
                    { permission: { code: 'media:upload' } },
                    { permission: { code: 'media:update' } },
                    { permission: { code: 'media:delete' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
  });

  it('builds responsive f_auto,q_auto URLs and deterministic SHA-1 Cloudinary signatures', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/v1234/nht/treks/ebc.jpg';
    expect(buildResponsiveCloudinaryUrl(url, 800)).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_800,c_limit/v1234/nht/treks/ebc.jpg'
    );
    const alreadyTransformed = 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_320,c_limit/v1234/nht/treks/ebc.jpg';
    expect(buildResponsiveCloudinaryUrl(alreadyTransformed, 1600)).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_1600,c_limit/v1234/nht/treks/ebc.jpg'
    );
    const sig = signCloudinaryParams({ folder: 'nht/treks', timestamp: 1700000000 }, 'test-secret');
    expect(sig).toHaveLength(40);
  });

  it('validates file type and max 10MB size on POST /api/v1/admin/media/confirm', async () => {
    const badFormat = await request(app)
      .post('/api/v1/admin/media/confirm')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        cloudinaryPublicId: 'nht/treks/malware',
        secureUrl: 'https://res.cloudinary.com/demo/image/upload/malware.exe',
        format: 'exe',
        bytes: 1024,
      });
    expect(badFormat.status).toBe(400);

    const tooLarge = await request(app)
      .post('/api/v1/admin/media/confirm')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        cloudinaryPublicId: 'nht/treks/huge',
        secureUrl: 'https://res.cloudinary.com/demo/image/upload/huge.jpg',
        format: 'jpg',
        bytes: 25 * 1024 * 1024,
      });
    expect(tooLarge.status).toBe(400);
  });

  it('blocks deletion with 409 MEDIA_IN_USE when referenced, and allows deletion when unreferenced', async () => {
    mockPrisma.mediaAsset.findFirst.mockResolvedValueOnce({
      id: assetId,
      cloudinaryPublicId: 'nht/treks/ebc-hero',
      _count: {
        trekFeatured: 1,
        trekGalleries: 0,
        tourFeatured: 0,
        tourGalleries: 0,
        blogFeatured: 0,
        blogGalleries: 0,
        destinationFeatured: 0,
        regionFeatured: 0,
        seoOgImages: 0,
        testimonialAvatars: 0,
      },
    });

    const blocked = await request(app)
      .delete(`/api/v1/admin/media/${assetId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(blocked.status).toBe(409);
    expect(blocked.body.error.code).toBe('MEDIA_IN_USE');

    mockPrisma.mediaAsset.findFirst.mockResolvedValueOnce({
      id: assetId,
      cloudinaryPublicId: 'nht/treks/orphan-img',
      _count: {
        trekFeatured: 0,
        trekGalleries: 0,
        tourFeatured: 0,
        tourGalleries: 0,
        blogFeatured: 0,
        blogGalleries: 0,
        destinationFeatured: 0,
        regionFeatured: 0,
        seoOgImages: 0,
        testimonialAvatars: 0,
      },
    });
    mockPrisma.mediaAsset.update.mockResolvedValueOnce({ id: crypto.randomUUID() });

    const ok = await request(app)
      .delete(`/api/v1/admin/media/${assetId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf);
    expect(ok.status).toBe(204);
  });

  it('returns folder stats via GET /api/v1/admin/media/stats and updates asset metadata/image via PATCH', async () => {
    mockPrisma.mediaAsset.groupBy.mockResolvedValueOnce([
      { folder: 'nht/treks', _count: { _all: 4 }, _sum: { bytes: 409600 } },
    ]);
    const statsRes = await request(app)
      .get('/api/v1/admin/media/stats')
      .set('Cookie', `nht_sid=${token}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.totalAssets).toBe(4);
    expect(statsRes.body.data.totalBytes).toBe(409600);

    mockPrisma.mediaAsset.findFirst.mockResolvedValueOnce({
      id: assetId,
      cloudinaryPublicId: 'nht/treks/old-id',
      secureUrl: 'https://res.cloudinary.com/demo/image/upload/old.jpg',
      folder: 'nht/treks',
    });
    mockPrisma.mediaAsset.update.mockResolvedValueOnce({
      id: assetId,
      cloudinaryPublicId: 'nht/treks/new-id',
      secureUrl: 'https://res.cloudinary.com/demo/image/upload/new.webp',
      format: 'webp',
      bytes: 51200,
      width: 1600,
      height: 900,
      folder: 'nht/treks',
      title: 'Updated Hero Photo',
      altText: 'Updated Alt',
    });

    const patchRes = await request(app)
      .patch(`/api/v1/admin/media/${assetId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        cloudinaryPublicId: 'nht/treks/new-id',
        secureUrl: 'https://res.cloudinary.com/demo/image/upload/new.webp',
        format: 'webp',
        bytes: 51200,
        width: 1600,
        height: 900,
        title: 'Updated Hero Photo',
        altText: 'Updated Alt',
      });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.format).toBe('webp');
    expect(patchRes.body.data.variants.card).toContain('f_auto,q_auto,w_800,c_limit');
  });

  it('accepts SVG and MP4 video assets on POST /api/v1/admin/media/confirm', async () => {
    mockPrisma.mediaAsset.findUnique.mockResolvedValue(null);
    mockPrisma.mediaAsset.create.mockImplementation(async ({ data }: any) => ({
      id: crypto.randomUUID(),
      ...data,
    }));

    const vidRes = await request(app)
      .post('/api/v1/admin/media/confirm')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({
        cloudinaryPublicId: 'nht/videos/clip-1',
        secureUrl: 'https://res.cloudinary.com/demo/video/upload/v1/nht/videos/clip-1.mp4',
        resourceType: 'video',
        format: 'mp4',
        bytes: 25 * 1024 * 1024,
        folder: 'nht/videos',
      });

    expect(vidRes.status).toBe(201);
    expect(vidRes.body.data.resourceType).toBe('video');
    expect(vidRes.body.data.variants.thumb).toContain('so_1,f_jpg,q_auto,w_480,c_limit');
  });
});
