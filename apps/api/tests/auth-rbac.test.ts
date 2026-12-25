import crypto from 'node:crypto';
import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROLE_PERMISSION_MATRIX } from '../src/config/rbac-definitions';
import { computeCsrfToken, hashPassword, verifyCsrfToken, verifyPassword } from '../src/utils/crypto';

// In-memory store backing mocked Prisma client for fast, deterministic end-to-end HTTP tests
interface MockUser {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  avatarUrl: string | null;
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  passwordResetTokenHash: string | null;
  passwordResetExpiresAt: Date | null;
  createdAt: Date;
  deletedAt: Date | null;
  roleSlugs: string[];
}

interface MockSession {
  id: string;
  sessionTokenHash: string;
  csrfSecret: string;
  userId: string;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
  lastActivityAt: Date;
  createdAt: Date;
}

const { users, sessions, mockPrisma } = vi.hoisted(() => {
  const _users = new Map<string, any>();
  const _sessions = new Map<string, any>();

  const _mockPrisma: any = {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
    role: { findMany: vi.fn() },
    userRole: { createMany: vi.fn(), deleteMany: vi.fn() },
    session: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    activityLog: { create: vi.fn() },
    $transaction: vi.fn(),
  };

  return { users: _users, sessions: _sessions, mockPrisma: _mockPrisma };
});

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

function hydrateUserWithRoles(u: MockUser) {
  return {
    ...u,
    userRoles: u.roleSlugs.map((slug) => ({
      role: {
        id: `role-${slug}`,
        name: slug,
        slug,
        rolePermissions: (ROLE_PERMISSION_MATRIX[slug as keyof typeof ROLE_PERMISSION_MATRIX] || []).map((code) => ({
          permission: { code, module: code.split(':')[0], action: code.split(':')[1] },
        })),
      },
    })),
  };
}

function wireMockImplementations() {
  mockPrisma.user.findUnique.mockImplementation(async ({ where }: any) => {
    for (const u of users.values()) {
      if ((where.email && u.email === where.email) || (where.id && u.id === where.id)) {
        return hydrateUserWithRoles(u);
      }
    }
    return null;
  });
  mockPrisma.user.findFirst.mockImplementation(async ({ where }: any) => {
    for (const u of users.values()) {
      if (where.id && u.id !== where.id) continue;
      if (where.deletedAt === null && u.deletedAt !== null) continue;
      if (where.isActive !== undefined && u.isActive !== where.isActive) continue;
      if (where.passwordResetTokenHash && u.passwordResetTokenHash !== where.passwordResetTokenHash) continue;
      if (where.passwordResetExpiresAt?.gt && (!u.passwordResetExpiresAt || u.passwordResetExpiresAt <= where.passwordResetExpiresAt.gt)) continue;
      return hydrateUserWithRoles(u);
    }
    return null;
  });
  mockPrisma.user.findMany.mockImplementation(async () =>
    Array.from(users.values()).filter((u) => !u.deletedAt).map(hydrateUserWithRoles)
  );
  mockPrisma.user.count.mockImplementation(async () =>
    Array.from(users.values()).filter((u) => !u.deletedAt).length
  );
  mockPrisma.user.update.mockImplementation(async ({ where, data }: any) => {
    const u = users.get(where.id);
    if (!u) throw new Error('User not found');
    Object.assign(u, data);
    return hydrateUserWithRoles(u);
  });
  mockPrisma.user.create.mockImplementation(async ({ data }: any) => {
    const created: MockUser = {
      id: crypto.randomUUID(),
      email: data.email,
      passwordHash: data.passwordHash,
      fullName: data.fullName,
      avatarUrl: null,
      isActive: data.isActive ?? true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: null,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      createdAt: new Date(),
      deletedAt: null,
      roleSlugs: [],
    };
    users.set(created.id, created);
    return created;
  });
  mockPrisma.role.findMany.mockImplementation(async ({ where }: any = {}) => {
    const slugs = where?.slug?.in ?? Object.keys(ROLE_PERMISSION_MATRIX);
    return slugs
      .filter((s: string) => s in ROLE_PERMISSION_MATRIX)
      .map((slug: string) => ({
        id: `role-${slug}`,
        name: slug,
        slug,
        description: slug,
        isSystem: true,
        rolePermissions: ROLE_PERMISSION_MATRIX[slug as keyof typeof ROLE_PERMISSION_MATRIX].map((code) => ({
          permission: { code, module: code.split(':')[0], action: code.split(':')[1] },
        })),
      }));
  });
  mockPrisma.userRole.createMany.mockImplementation(async ({ data }: any) => {
    for (const row of data) {
      const u = users.get(row.userId);
      if (u) {
        const slug = String(row.roleId).replace(/^role-/, '');
        if (!u.roleSlugs.includes(slug)) u.roleSlugs.push(slug);
      }
    }
    return { count: data.length };
  });
  mockPrisma.userRole.deleteMany.mockImplementation(async ({ where }: any) => {
    const u = users.get(where.userId);
    if (u) u.roleSlugs = [];
    return { count: 1 };
  });
  mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
    for (const s of sessions.values()) {
      if (s.sessionTokenHash === where.sessionTokenHash) {
        const u = users.get(s.userId);
        return { ...s, user: u ? hydrateUserWithRoles(u) : null };
      }
    }
    return null;
  });
  mockPrisma.session.findMany.mockImplementation(async ({ where }: any) =>
    Array.from(sessions.values()).filter(
      (s) => s.userId === where.userId && s.revokedAt === null && s.expiresAt > where.expiresAt.gt
    )
  );
  mockPrisma.session.create.mockImplementation(async ({ data }: any) => {
    const s: MockSession = {
      id: crypto.randomUUID(),
      sessionTokenHash: data.sessionTokenHash,
      csrfSecret: data.csrfSecret,
      userId: data.userId,
      ipAddress: data.ipAddress ?? null,
      userAgent: data.userAgent ?? null,
      expiresAt: data.expiresAt,
      revokedAt: null,
      lastActivityAt: data.lastActivityAt ?? new Date(),
      createdAt: new Date(),
    };
    sessions.set(s.id, s);
    return s;
  });
  mockPrisma.session.update.mockImplementation(async ({ where, data }: any) => {
    const s = sessions.get(where.id);
    if (!s) throw new Error('Session not found');
    Object.assign(s, data);
    return s;
  });
  mockPrisma.session.updateMany.mockImplementation(async ({ where, data }: any) => {
    let count = 0;
    for (const s of sessions.values()) {
      if (where.sessionTokenHash && s.sessionTokenHash !== where.sessionTokenHash) continue;
      if (where.userId && s.userId !== where.userId) continue;
      if (where.revokedAt === null && s.revokedAt !== null) continue;
      Object.assign(s, data);
      count++;
    }
    return { count };
  });
  mockPrisma.activityLog.create.mockImplementation(async () => ({ id: crypto.randomUUID() }));
  mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
}

import { createApp } from '../src/app';

describe('E03 Authentication, Sessions, CSRF & RBAC', () => {
  const app = createApp();
  let superAdminHash = '';
  let adminHash = '';
  let editorHash = '';

  beforeAll(async () => {
    superAdminHash = await hashPassword('SuperPass!2026');
    adminHash = await hashPassword('AdminPass!2026');
    editorHash = await hashPassword('EditorPass!2026');
  });

  beforeEach(() => {
    wireMockImplementations();
    users.clear();
    sessions.clear();
    const now = new Date();

    const seedUsers: MockUser[] = [
      {
        id: '11111111-1111-4111-8111-111111111111',
        email: 'super@namastehikingtrek.com',
        passwordHash: superAdminHash,
        fullName: 'Super Admin',
        avatarUrl: null,
        isActive: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: null,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        createdAt: now,
        deletedAt: null,
        roleSlugs: ['super_admin'],
      },
      {
        id: '22222222-2222-4222-8222-222222222222',
        email: 'admin@namastehikingtrek.com',
        passwordHash: adminHash,
        fullName: 'Operations Admin',
        avatarUrl: null,
        isActive: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: null,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        createdAt: now,
        deletedAt: null,
        roleSlugs: ['administrator'],
      },
      {
        id: '33333333-3333-4333-8333-333333333333',
        email: 'editor@namastehikingtrek.com',
        passwordHash: editorHash,
        fullName: 'Content Editor',
        avatarUrl: null,
        isActive: true,
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: null,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        createdAt: now,
        deletedAt: null,
        roleSlugs: ['editor'],
      },
    ];

    for (const u of seedUsers) users.set(u.id, u);
  });

  it('hashes passwords with Argon2id and verifies CSRF tokens in constant time', async () => {
    expect(superAdminHash.startsWith('$argon2id$')).toBe(true);
    expect(await verifyPassword(superAdminHash, 'SuperPass!2026')).toBe(true);
    expect(await verifyPassword(superAdminHash, 'wrong')).toBe(false);

    const token = computeCsrfToken('sess-1', 'secret-1');
    expect(verifyCsrfToken(token, 'sess-1', 'secret-1')).toBe(true);
    expect(verifyCsrfToken('tampered-token', 'sess-1', 'secret-1')).toBe(false);
  });

  it('logs in with valid credentials, sets HttpOnly cookie, rotates session, and returns /me', async () => {
    const loginRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'super@namastehikingtrek.com', password: 'SuperPass!2026' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.roles).toContain('super_admin');
    expect(loginRes.body.data.csrfToken).toBeTruthy();

    const setCookie = loginRes.headers['set-cookie']?.[0] || '';
    expect(setCookie).toContain('nht_sid=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('Path=/api/v1/admin');

    const meRes = await request(app).get('/api/v1/admin/auth/me').set('Cookie', setCookie);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('super@namastehikingtrek.com');

    // Second login with existing cookie rotates (revokes) old session
    const secondLogin = await request(app)
      .post('/api/v1/admin/auth/login')
      .set('Cookie', setCookie)
      .send({ email: 'super@namastehikingtrek.com', password: 'SuperPass!2026' });
    expect(secondLogin.status).toBe(200);

    const oldCookieMe = await request(app).get('/api/v1/admin/auth/me').set('Cookie', setCookie);
    expect(oldCookieMe.status).toBe(401);
  });

  it('rejects wrong password, locked account, deactivated account, and unauthenticated access', async () => {
    const badRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'editor@namastehikingtrek.com', password: 'WrongPassword123' });
    expect(badRes.status).toBe(401);
    expect(badRes.body.error.code).toBe('INVALID_CREDENTIALS');

    const editor = users.get('33333333-3333-4333-8333-333333333333')!;
    expect(editor.failedLoginAttempts).toBe(1);

    editor.lockedUntil = new Date(Date.now() + 60_000);
    const lockedRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'editor@namastehikingtrek.com', password: 'EditorPass!2026' });
    expect(lockedRes.status).toBe(403);
    expect(lockedRes.body.error.code).toBe('ACCOUNT_LOCKED');

    editor.lockedUntil = null;
    editor.isActive = false;
    const inactiveRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'editor@namastehikingtrek.com', password: 'EditorPass!2026' });
    expect(inactiveRes.status).toBe(403);
    expect(inactiveRes.body.error.code).toBe('ACCOUNT_DEACTIVATED');

    const unauth = await request(app).get('/api/v1/admin/auth/me');
    expect(unauth.status).toBe(401);
  });

  it('enforces CSRF token on mutating admin routes and revokes session on logout', async () => {
    const loginRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'super@namastehikingtrek.com', password: 'SuperPass!2026' });
    const cookie = loginRes.headers['set-cookie'][0];
    const csrfToken = loginRes.body.data.csrfToken;

    // Missing CSRF header -> 403
    const noCsrf = await request(app).post('/api/v1/admin/auth/logout').set('Cookie', cookie);
    expect(noCsrf.status).toBe(403);
    expect(noCsrf.body.error.code).toBe('CSRF_INVALID');

    // Valid CSRF header -> 204 and session revoked
    const logoutOk = await request(app)
      .post('/api/v1/admin/auth/logout')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    expect(logoutOk.status).toBe(204);

    const afterLogout = await request(app).get('/api/v1/admin/auth/me').set('Cookie', cookie);
    expect(afterLogout.status).toBe(401);
  });

  it('enforces RBAC across editor, administrator, and super_admin roles', async () => {
    // 1. Editor cannot access /admin/users
    const editorLogin = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'editor@namastehikingtrek.com', password: 'EditorPass!2026' });
    const editorUsers = await request(app)
      .get('/api/v1/admin/users')
      .set('Cookie', editorLogin.headers['set-cookie'][0]);
    expect(editorUsers.status).toBe(403);
    expect(editorUsers.body.error.code).toBe('INSUFFICIENT_PERMISSIONS');

    // 2. Administrator can list /admin/users, cannot access /admin/roles, and cannot create super_admin
    const adminLogin = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'admin@namastehikingtrek.com', password: 'AdminPass!2026' });
    const adminCookie = adminLogin.headers['set-cookie'][0];
    const adminCsrf = adminLogin.body.data.csrfToken;

    const adminUsers = await request(app).get('/api/v1/admin/users').set('Cookie', adminCookie);
    expect(adminUsers.status).toBe(200);

    const adminRoles = await request(app).get('/api/v1/admin/roles').set('Cookie', adminCookie);
    expect(adminRoles.status).toBe(403);

    const escalateAttempt = await request(app)
      .post('/api/v1/admin/users')
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        email: 'rogue@namastehikingtrek.com',
        fullName: 'Rogue User',
        password: 'StrongPassword123',
        roleSlugs: ['super_admin'],
      });
    expect(escalateAttempt.status).toBe(403);
    expect(escalateAttempt.body.error.code).toBe('SUPER_ADMIN_REQUIRED');

    // 3. Super Admin can access /admin/roles
    const superLogin = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'super@namastehikingtrek.com', password: 'SuperPass!2026' });
    const superRoles = await request(app)
      .get('/api/v1/admin/roles')
      .set('Cookie', superLogin.headers['set-cookie'][0]);
    expect(superRoles.status).toBe(200);
    expect(superRoles.body.data.length).toBe(5);
  });
});
