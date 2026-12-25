import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  trekkingPackage: { count: vi.fn() },
  tourPackage: { count: vi.fn() },
  blogPost: { count: vi.fn() },
  destination: { count: vi.fn() },
  region: { count: vi.fn() },
  inquiry: { count: vi.fn() },
  bookingRequest: { count: vi.fn() },
  activityLog: { findMany: vi.fn(), count: vi.fn() },
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E04 Dashboard Stats & Activity Logs API', () => {
  const app = createApp();
  const rawToken = 'test-session-token-for-dashboard-123456';

  beforeEach(() => {
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'sess-dash-1',
      sessionTokenHash: sha256Hex(rawToken),
      csrfSecret: 'csrf-secret',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 3600_000),
      revokedAt: null,
      lastActivityAt: new Date(),
      user: {
        id: 'user-1',
        email: 'admin@namastehikingtrek.com',
        fullName: 'Admin User',
        avatarUrl: null,
        isActive: true,
        deletedAt: null,
        userRoles: [
          {
            role: {
              slug: 'administrator',
              rolePermissions: [
                { permission: { code: 'dashboard:read' } },
                { permission: { code: 'activity_logs:read' } },
              ],
            },
          },
        ],
      },
    });

    mockPrisma.trekkingPackage.count.mockResolvedValueOnce(39).mockResolvedValueOnce(2);
    mockPrisma.tourPackage.count.mockResolvedValueOnce(7).mockResolvedValueOnce(1);
    mockPrisma.blogPost.count.mockResolvedValueOnce(12).mockResolvedValueOnce(4);
    mockPrisma.destination.count.mockResolvedValueOnce(15);
    mockPrisma.region.count.mockResolvedValueOnce(11);
    mockPrisma.inquiry.count.mockResolvedValueOnce(5).mockResolvedValueOnce(14);
    mockPrisma.bookingRequest.count.mockResolvedValueOnce(3);
    mockPrisma.activityLog.findMany.mockResolvedValue([
      {
        id: 'log-1',
        action: 'auth.login',
        entityType: 'session',
        entityId: 'sess-dash-1',
        summary: 'Admin logged in',
        createdAt: new Date().toISOString(),
        actor: { id: 'user-1', fullName: 'Admin User', email: 'admin@namastehikingtrek.com' },
      },
    ]);
    mockPrisma.activityLog.count.mockResolvedValue(1);
  });

  it('rejects unauthenticated requests to /api/v1/admin/dashboard/stats', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard/stats');
    expect(res.status).toBe(401);
  });

  it('returns live database counts and recent activity for authorized staff', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard/stats')
      .set('Cookie', `nht_sid=${rawToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.counts).toMatchObject({
      publishedPackages: 46,
      draftPackages: 3,
      publishedTrekPackages: 39,
      publishedTourPackages: 7,
      publishedBlogs: 12,
      totalDestinations: 15,
      totalRegions: 11,
      newInquiries: 5,
      pendingInquiries: 14,
      pendingBookingRequests: 3,
    });
    expect(res.body.data.recentActivity).toHaveLength(1);
  });

  it('returns paginated activity logs for users with activity_logs:read', async () => {
    const res = await request(app)
      .get('/api/v1/admin/activity-logs?page=1&limit=10')
      .set('Cookie', `nht_sid=${rawToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });
});
