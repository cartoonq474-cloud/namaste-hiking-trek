import { BookingRequestStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  trekkingPackage: { findUnique: vi.fn() },
  tourPackage: { findUnique: vi.fn() },
  bookingRequest: { findMany: vi.fn(), findFirst: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn() },
  activityLog: { create: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E12 Booking Request Management API', () => {
  const app = createApp();
  const token = 'bkg-mgr-token-123';
  const csrf = computeCsrfToken('sess-bm', 'sec-bm');
  const bookingId = '34343434-3434-4343-8343-343434343434';

  beforeEach(() => {
    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(token)) {
        return {
          id: 'sess-bm',
          csrfSecret: 'sec-bm',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'u-bm',
            email: 'crm@namastehikingtrek.com',
            fullName: 'CRM',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'inquiry_manager',
                  rolePermissions: [
                    { permission: { code: 'bookings:read' } },
                    { permission: { code: 'bookings:update' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.trekkingPackage.findUnique.mockResolvedValue({ id: 'trek-ebc' });
    mockPrisma.bookingRequest.create.mockImplementation(async ({ data }: any) => ({
      id: bookingId,
      referenceCode: data.referenceCode,
      status: BookingRequestStatus.PENDING,
      createdAt: new Date(),
    }));
    mockPrisma.bookingRequest.findFirst.mockResolvedValue({
      id: bookingId,
      referenceCode: 'BKG-20261213-1234',
      status: BookingRequestStatus.PENDING,
      deletedAt: null,
    });
    mockPrisma.bookingRequest.update.mockImplementation(async ({ data }: any) => ({ id: bookingId, ...data }));
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
  });

  it('creates public booking request with BKG- reference code', async () => {
    const res = await request(app).post('/api/v1/booking-requests').send({
      customerName: 'Maya Sherpa',
      email: 'maya@example.com',
      packageSlug: 'everest-base-camp-trek',
      preferredStartDate: '2026-10-15',
      travelerCount: 3,
      specialRequests: 'Vegetarian meals preferred.',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.referenceCode).toMatch(/^BKG-/);
  });

  it('updates booking request status and decimal-safe quoted price', async () => {
    const badPrice = await request(app)
      .patch(`/api/v1/admin/bookings/${bookingId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ quotedPriceAmount: 'abc' });
    expect(badPrice.status).toBe(400);

    const ok = await request(app)
      .patch(`/api/v1/admin/bookings/${bookingId}`)
      .set('Cookie', `nht_sid=${token}`)
      .set('X-CSRF-Token', csrf)
      .send({ status: 'QUOTED', quotedPriceAmount: '4035.00', currency: 'USD' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.status).toBe('QUOTED');
  });
});
