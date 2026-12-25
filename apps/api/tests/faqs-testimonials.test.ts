import crypto from 'node:crypto';
import { PublicationStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  faq: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
  testimonial: { findMany: vi.fn(), findFirst: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn() },
  activityLog: { create: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E13 Testimonials & FAQs API', () => {
  const app = createApp();
  const token = 'faq-mgr-token-123';
  const csrf = computeCsrfToken('sess-fm', 'sec-fm');

  beforeEach(() => {
    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(token)) {
        return {
          id: 'sess-fm',
          csrfSecret: 'sec-fm',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'u-fm',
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
                    { permission: { code: 'faqs:manage' } },
                    { permission: { code: 'testimonials:manage' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.faq.findMany.mockResolvedValue([
      { id: 'f1', question: 'Do I need travel insurance?', answer: 'Yes, covering helicopter evacuation.', status: PublicationStatus.PUBLISHED },
    ]);
    mockPrisma.testimonial.findMany.mockResolvedValue([
      { id: 't1', authorName: 'Sarah K.', rating: 5, content: 'Unforgettable EBC trek!', status: PublicationStatus.PUBLISHED },
    ]);
    mockPrisma.testimonial.count.mockResolvedValue(1);
    mockPrisma.testimonial.create.mockImplementation(async ({ data }: any) => ({ id: crypto.randomUUID(), ...data }));
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
  });

  it('serves published FAQs and testimonials publicly', async () => {
    const faqs = await request(app).get('/api/v1/faqs');
    expect(faqs.status).toBe(200);
    expect(faqs.body.data).toHaveLength(1);

    const reviews = await request(app).get('/api/v1/testimonials');
    expect(reviews.status).toBe(200);
    expect(reviews.body.data).toHaveLength(1);
  });

  it('validates rating range (1-5) on POST /api/v1/admin/testimonials', async () => {
    const badRating = await request(app)
      .post('/api/v1/admin/testimonials')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ authorName: 'Test', rating: 9, content: 'Great mountain trek experience!' });
    expect(badRating.status).toBe(400);

    const ok = await request(app)
      .post('/api/v1/admin/testimonials')
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ authorName: 'Liam T.', authorCountry: 'Australia', rating: 5, content: 'Amazing local Sherpa guides on Manaslu Circuit!' });
    expect(ok.status).toBe(201);
  });
});
