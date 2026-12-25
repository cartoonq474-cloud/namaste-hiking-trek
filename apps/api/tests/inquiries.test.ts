import crypto from 'node:crypto';
import { InquiryStatus } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { computeCsrfToken, sha256Hex } from '../src/utils/crypto';

const mockPrisma = vi.hoisted(() => ({
  session: { findUnique: vi.fn(), update: vi.fn() },
  trekkingPackage: { findUnique: vi.fn() },
  tourPackage: { findUnique: vi.fn() },
  inquiry: { findMany: vi.fn(), findFirst: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn() },
  inquiryAssignment: { updateMany: vi.fn(), create: vi.fn() },
  inquiryNote: { create: vi.fn() },
  activityLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

import { createApp } from '../src/app';

describe('E11 Inquiry Management API', () => {
  const app = createApp();
  const editorToken = 'inq-editor-token';
  const crmToken = 'inq-crm-token';
  const crmCsrf = computeCsrfToken('sess-crm', 'sec-crm');
  const inquiryId = '12121212-1212-4121-8121-121212121212';

  beforeEach(() => {
    mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
      if (where.sessionTokenHash === sha256Hex(editorToken)) {
        return {
          id: 'sess-ed',
          csrfSecret: 'sec-ed',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'u-ed',
            email: 'editor@namastehikingtrek.com',
            fullName: 'Editor',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [{ role: { slug: 'editor', rolePermissions: [{ permission: { code: 'blogs:read' } }] } }],
          },
        };
      }
      if (where.sessionTokenHash === sha256Hex(crmToken)) {
        return {
          id: 'sess-crm',
          csrfSecret: 'sec-crm',
          expiresAt: new Date(Date.now() + 3600_000),
          revokedAt: null,
          lastActivityAt: new Date(),
          user: {
            id: 'u-crm',
            email: 'crm@namastehikingtrek.com',
            fullName: 'Inquiry Manager',
            avatarUrl: null,
            isActive: true,
            deletedAt: null,
            userRoles: [
              {
                role: {
                  slug: 'inquiry_manager',
                  rolePermissions: [
                    { permission: { code: 'inquiries:read' } },
                    { permission: { code: 'inquiries:update' } },
                    { permission: { code: 'inquiries:assign' } },
                  ],
                },
              },
            ],
          },
        };
      }
      return null;
    });

    mockPrisma.trekkingPackage.findUnique.mockResolvedValue({ id: 'trek-1', title: 'Everest Base Camp Trek' });
    mockPrisma.inquiry.create.mockImplementation(async ({ data }: any) => ({
      id: inquiryId,
      referenceCode: data.referenceCode,
      status: InquiryStatus.NEW,
      createdAt: new Date(),
    }));
    mockPrisma.inquiry.findFirst.mockResolvedValue({
      id: inquiryId,
      referenceCode: 'INQ-20261213-ABCD',
      status: InquiryStatus.NEW,
      deletedAt: null,
    });
    mockPrisma.inquiry.update.mockImplementation(async ({ data }: any) => ({ id: inquiryId, ...data }));
    mockPrisma.inquiryAssignment.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.inquiryAssignment.create.mockResolvedValue({ id: crypto.randomUUID() });
    mockPrisma.inquiryNote.create.mockResolvedValue({ id: crypto.randomUUID(), note: 'Sent quote PDF' });
    mockPrisma.activityLog.create.mockResolvedValue({ id: 'log-1' });
    mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
  });

  it('accepts public inquiry submission and silently drops honeypot bots', async () => {
    const ok = await request(app).post('/api/v1/inquiries').send({
      customerName: 'Alex Mercer',
      email: 'alex@example.com',
      country: 'UK',
      packageSlug: 'everest-base-camp-trek',
      travelerCount: 2,
      message: 'Looking for October 2026 EBC private trek quote.',
      source: 'PACKAGE_INQUIRY',
    });
    expect(ok.status).toBe(201);
    expect(ok.body.data.referenceCode).toMatch(/^INQ-/);

    mockPrisma.inquiry.create.mockClear();
    const bot = await request(app).post('/api/v1/inquiries').send({
      customerName: 'Spam Bot',
      email: 'bot@spam.example',
      message: 'Buy crypto now!',
      _honey: 'filled-by-bot',
    });
    expect(bot.status).toBe(202);
    expect(mockPrisma.inquiry.create).not.toHaveBeenCalled();
  });

  it('protects customer records from unauthorized roles and allows Inquiry Manager CRM actions', async () => {
    const editorDenied = await request(app)
      .get('/api/v1/admin/inquiries')
      .set('Cookie', `nht_sid=${editorToken}`);
    expect(editorDenied.status).toBe(403);

    const statusOk = await request(app)
      .patch(`/api/v1/admin/inquiries/${inquiryId}/status`)
      .set('Cookie', `nht_sid=${crmToken}`)
      .set('X-CSRF-Token', crmCsrf)
      .send({ status: 'QUOTED' });
    expect(statusOk.status).toBe(200);

    const noteOk = await request(app)
      .post(`/api/v1/admin/inquiries/${inquiryId}/notes`)
      .set('Cookie', `nht_sid=${crmToken}`)
      .set('X-CSRF-Token', crmCsrf)
      .send({ note: 'Sent quote PDF' });
    expect(noteOk.status).toBe(201);

    const editOk = await request(app)
      .patch(`/api/v1/admin/inquiries/${inquiryId}`)
      .set('Cookie', `nht_sid=${crmToken}`)
      .set('X-CSRF-Token', crmCsrf)
      .send({ travelerCount: 4, country: 'Canada', customerName: 'Alex Mercer' });
    expect(editOk.status).toBe(200);
    expect(editOk.body.data.travelerCount).toBe(4);
    expect(editOk.body.data.country).toBe('Canada');
  });
});
