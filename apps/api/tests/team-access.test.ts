import crypto from 'node:crypto';
import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS, ROLE_PERMISSION_MATRIX, SYSTEM_ROLES } from '../src/config/rbac-definitions';
import { hashPassword, verifyPassword } from '../src/utils/crypto';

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
  updatedAt: Date;
  deletedAt: Date | null;
  roleIds: string[];
}

interface MockRole {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  permissionCodes: string[];
  createdAt: Date;
  updatedAt: Date;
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

const { users, roles, sessions, logs, mockPrisma } = vi.hoisted(() => {
  const _users = new Map<string, any>();
  const _roles = new Map<string, any>();
  const _sessions = new Map<string, any>();
  const _logs: any[] = [];

  const _mockPrisma: any = {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
    role: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    permission: {
      findMany: vi.fn(),
    },
    userRole: {
      createMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    rolePermission: {
      createMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    session: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    activityLog: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  return { users: _users, roles: _roles, sessions: _sessions, logs: _logs, mockPrisma: _mockPrisma };
});

vi.mock('../src/config/prisma', () => ({
  prisma: mockPrisma,
  checkDatabaseHealth: vi.fn(async () => true),
  disconnectDatabase: vi.fn(async () => {}),
}));

function hydrateRole(r: MockRole) {
  const activeUsers = Array.from(users.values()).filter((u) => !u.deletedAt && u.roleIds.includes(r.id)).length;
  return {
    ...r,
    rolePermissions: r.permissionCodes.map((code) => {
      const p = PERMISSIONS.find((perm) => perm.code === code) || { code, module: code.split(':')[0], action: code.split(':')[1] };
      return { permission: { id: `perm-${p.code}`, ...p } };
    }),
    _count: {
      userRoles: activeUsers,
      rolePermissions: r.permissionCodes.length,
    },
  };
}

function hydrateUser(u: MockUser) {
  const now = new Date();
  const activeSessions = Array.from(sessions.values()).filter(
    (s) => s.userId === u.id && s.revokedAt === null && s.expiresAt > now
  );
  return {
    ...u,
    userRoles: u.roleIds
      .map((rid) => roles.get(rid))
      .filter(Boolean)
      .map((r) => ({ role: hydrateRole(r) })),
    sessions: activeSessions,
    _count: {
      sessions: activeSessions.length,
      assignedInquiries: 2,
      assignedBookings: 1,
      authoredBlogs: 3,
      uploadedMedia: 4,
    },
  };
}

function matchesUserWhere(u: MockUser, where: any = {}): boolean {
  if (!where) return true;
  if (where.id) {
    if (typeof where.id === 'string' && u.id !== where.id) return false;
    if (where.id.not && u.id === where.id.not) return false;
  }
  if (where.email && u.email !== where.email) return false;
  if (where.deletedAt === null && u.deletedAt !== null) return false;
  if (where.deletedAt?.not === null && u.deletedAt === null) return false;
  if (where.isActive !== undefined && u.isActive !== where.isActive) return false;
  if (where.lastLoginAt === null && u.lastLoginAt !== null) return false;
  if (where.lockedUntil?.gt && (!u.lockedUntil || u.lockedUntil <= where.lockedUntil.gt)) return false;
  if (where.userRoles?.some?.role?.slug) {
    const slug = where.userRoles.some.role.slug;
    const has = u.roleIds.some((rid) => roles.get(rid)?.slug === slug);
    if (!has) return false;
  }
  if (where.NOT?.userRoles?.some?.role?.slug) {
    const slug = where.NOT.userRoles.some.role.slug;
    const has = u.roleIds.some((rid) => roles.get(rid)?.slug === slug);
    if (has) return false;
  }
  if (where.OR && Array.isArray(where.OR)) {
    const matched = where.OR.some((clause: any) => {
      if (clause.email?.contains) {
        return u.email.toLowerCase().includes(String(clause.email.contains).toLowerCase());
      }
      if (clause.fullName?.contains) {
        return u.fullName.toLowerCase().includes(String(clause.fullName.contains).toLowerCase());
      }
      return false;
    });
    if (!matched) return false;
  }
  return true;
}

function wireMocks() {
  mockPrisma.user.findUnique.mockImplementation(async ({ where }: any) => {
    for (const u of users.values()) {
      if ((where.email && u.email === where.email) || (where.id && u.id === where.id)) {
        return hydrateUser(u);
      }
    }
    return null;
  });
  mockPrisma.user.findFirst.mockImplementation(async ({ where }: any) => {
    for (const u of users.values()) {
      if (matchesUserWhere(u, where)) return hydrateUser(u);
    }
    return null;
  });
  mockPrisma.user.findMany.mockImplementation(async ({ where }: any = {}) =>
    Array.from(users.values())
      .filter((u) => matchesUserWhere(u, where))
      .map(hydrateUser)
  );
  mockPrisma.user.count.mockImplementation(async ({ where }: any = {}) =>
    Array.from(users.values()).filter((u) => matchesUserWhere(u, where)).length
  );
  mockPrisma.user.create.mockImplementation(async ({ data }: any) => {
    const now = new Date();
    const created: MockUser = {
      id: crypto.randomUUID(),
      email: data.email,
      passwordHash: data.passwordHash,
      fullName: data.fullName,
      avatarUrl: data.avatarUrl ?? null,
      isActive: data.isActive ?? true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: null,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      roleIds: [],
    };
    users.set(created.id, created);
    return hydrateUser(created);
  });
  mockPrisma.user.update.mockImplementation(async ({ where, data }: any) => {
    const u = users.get(where.id);
    if (!u) throw new Error('User not found');
    Object.assign(u, data, { updatedAt: new Date() });
    return hydrateUser(u);
  });

  mockPrisma.role.findUnique.mockImplementation(async ({ where }: any) => {
    for (const r of roles.values()) {
      if ((where.id && r.id === where.id) || (where.slug && r.slug === where.slug)) {
        return hydrateRole(r);
      }
    }
    return null;
  });
  mockPrisma.role.findMany.mockImplementation(async ({ where }: any = {}) => {
    const list = Array.from(roles.values()).filter((r) => {
      if (where?.slug?.in) return where.slug.in.includes(r.slug);
      return true;
    });
    return list.map(hydrateRole);
  });
  mockPrisma.role.create.mockImplementation(async ({ data }: any) => {
    const now = new Date();
    const created: MockRole = {
      id: crypto.randomUUID(),
      name: data.name,
      slug: data.slug,
      description: data.description ?? null,
      isSystem: Boolean(data.isSystem),
      permissionCodes: [],
      createdAt: now,
      updatedAt: now,
    };
    roles.set(created.id, created);
    return hydrateRole(created);
  });
  mockPrisma.role.update.mockImplementation(async ({ where, data }: any) => {
    const r = roles.get(where.id);
    if (!r) throw new Error('Role not found');
    Object.assign(r, data, { updatedAt: new Date() });
    return hydrateRole(r);
  });
  mockPrisma.role.delete.mockImplementation(async ({ where }: any) => {
    const r = roles.get(where.id);
    roles.delete(where.id);
    return r;
  });

  mockPrisma.permission.findMany.mockImplementation(async ({ where }: any = {}) => {
    const all = PERMISSIONS.map((p) => ({ id: `perm-${p.code}`, ...p, description: null }));
    if (where?.code?.in) {
      return all.filter((p) => where.code.in.includes(p.code));
    }
    return all;
  });

  mockPrisma.userRole.createMany.mockImplementation(async ({ data }: any) => {
    for (const row of data) {
      const u = users.get(row.userId);
      if (u && !u.roleIds.includes(row.roleId)) u.roleIds.push(row.roleId);
    }
    return { count: data.length };
  });
  mockPrisma.userRole.deleteMany.mockImplementation(async ({ where }: any) => {
    const u = users.get(where.userId);
    if (u) u.roleIds = [];
    return { count: 1 };
  });

  mockPrisma.rolePermission.createMany.mockImplementation(async ({ data }: any) => {
    for (const row of data) {
      const r = roles.get(row.roleId);
      const code = String(row.permissionId).replace(/^perm-/, '');
      if (r && !r.permissionCodes.includes(code)) r.permissionCodes.push(code);
    }
    return { count: data.length };
  });
  mockPrisma.rolePermission.deleteMany.mockImplementation(async ({ where }: any) => {
    const r = roles.get(where.roleId);
    if (r) r.permissionCodes = [];
    return { count: 1 };
  });

  mockPrisma.session.findUnique.mockImplementation(async ({ where }: any) => {
    for (const s of sessions.values()) {
      if (s.sessionTokenHash === where.sessionTokenHash) {
        const u = users.get(s.userId);
        return { ...s, user: u ? hydrateUser(u) : null };
      }
    }
    return null;
  });
  mockPrisma.session.findFirst.mockImplementation(async ({ where }: any) => {
    for (const s of sessions.values()) {
      if (where.id && s.id !== where.id) continue;
      if (where.revokedAt === null && s.revokedAt !== null) continue;
      const u = users.get(s.userId);
      return { ...s, user: u ? hydrateUser(u) : null };
    }
    return null;
  });
  mockPrisma.session.findMany.mockImplementation(async ({ where }: any = {}) =>
    Array.from(sessions.values())
      .filter((s) => {
        if (where?.userId && s.userId !== where.userId) return false;
        if (where?.revokedAt === null && s.revokedAt !== null) return false;
        if (where?.expiresAt?.gt && s.expiresAt <= where.expiresAt.gt) return false;
        const u = users.get(s.userId);
        if (where?.user && (!u || !matchesUserWhere(u, where.user))) return false;
        return true;
      })
      .map((s) => {
        const u = users.get(s.userId);
        return { ...s, user: u ? hydrateUser(u) : null };
      })
  );
  mockPrisma.session.count.mockImplementation(async ({ where }: any = {}) =>
    Array.from(sessions.values()).filter((s) => {
      if (where?.revokedAt === null && s.revokedAt !== null) return false;
      if (where?.expiresAt?.gt && s.expiresAt <= where.expiresAt.gt) return false;
      const u = users.get(s.userId);
      if (where?.user && (!u || !matchesUserWhere(u, where.user))) return false;
      return true;
    }).length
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
      if (where.id?.not && s.id === where.id.not) continue;
      if (where.revokedAt === null && s.revokedAt !== null) continue;
      if (where.expiresAt?.gt && s.expiresAt <= where.expiresAt.gt) continue;
      Object.assign(s, data);
      count++;
    }
    return { count };
  });

  mockPrisma.activityLog.create.mockImplementation(async ({ data }: any) => {
    const entry = { id: crypto.randomUUID(), ...data, createdAt: new Date() };
    logs.push(entry);
    return entry;
  });
  mockPrisma.activityLog.findMany.mockImplementation(async () =>
    logs.slice(-15).reverse().map((l) => {
      const actor = l.actorId ? users.get(l.actorId) : null;
      return {
        ...l,
        actor: actor ? { id: actor.id, fullName: actor.fullName, email: actor.email } : null,
      };
    })
  );

  mockPrisma.$transaction.mockImplementation(async (cb: (tx: any) => Promise<any>) => cb(mockPrisma));
}

import { createApp } from '../src/app';

describe('Team & Access Management API', () => {
  const app = createApp();
  let superHash = '';
  let adminHash = '';
  let editorHash = '';

  const SUPER_ID = '11111111-1111-4111-8111-111111111111';
  const ADMIN_ID = '22222222-2222-4222-8222-222222222222';
  const EDITOR_ID = '33333333-3333-4333-8333-333333333333';

  beforeAll(async () => {
    superHash = await hashPassword('SuperPass!2026');
    adminHash = await hashPassword('AdminPass!2026');
    editorHash = await hashPassword('EditorPass!2026');
  });

  beforeEach(() => {
    wireMocks();
    users.clear();
    roles.clear();
    sessions.clear();
    logs.length = 0;

    const now = new Date();
    const roleIdsBySlug = new Map<string, string>();
    for (const def of SYSTEM_ROLES) {
      const id = crypto.randomUUID();
      roleIdsBySlug.set(def.slug, id);
      roles.set(id, {
        id,
        name: def.name,
        slug: def.slug,
        description: def.description,
        isSystem: def.isSystem,
        permissionCodes: [...ROLE_PERMISSION_MATRIX[def.slug]],
        createdAt: now,
        updatedAt: now,
      });
    }

    users.set(SUPER_ID, {
      id: SUPER_ID,
      email: 'super@namastehikingtrek.com',
      passwordHash: superHash,
      fullName: 'Super Admin',
      avatarUrl: null,
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: now,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      roleIds: [roleIdsBySlug.get('super_admin')!],
    });

    users.set(ADMIN_ID, {
      id: ADMIN_ID,
      email: 'admin@namastehikingtrek.com',
      passwordHash: adminHash,
      fullName: 'Operations Admin',
      avatarUrl: null,
      isActive: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: now,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      roleIds: [roleIdsBySlug.get('administrator')!],
    });

    users.set(EDITOR_ID, {
      id: EDITOR_ID,
      email: 'editor@namastehikingtrek.com',
      passwordHash: editorHash,
      fullName: 'Locked Editor',
      avatarUrl: null,
      isActive: true,
      failedLoginAttempts: 10,
      lockedUntil: new Date(Date.now() + 15 * 60 * 1000),
      lastLoginAt: null,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      roleIds: [roleIdsBySlug.get('editor')!],
    });
  });

  async function loginAs(email: string, password: string) {
    const res = await request(app).post('/api/v1/admin/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    return {
      cookie: res.headers['set-cookie'][0],
      csrf: res.body.data.csrfToken as string,
    };
  }

  it('returns team overview stats, filtered user list, and detailed staff profile', async () => {
    const { cookie } = await loginAs('super@namastehikingtrek.com', 'SuperPass!2026');

    const overviewRes = await request(app).get('/api/v1/admin/users/overview').set('Cookie', cookie);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.data.totalStaff).toBe(3);
    expect(overviewRes.body.data.lockedStaff).toBe(1);
    expect(overviewRes.body.data.totalRoles).toBe(5);

    const lockedOnly = await request(app).get('/api/v1/admin/users?status=locked').set('Cookie', cookie);
    expect(lockedOnly.status).toBe(200);
    expect(lockedOnly.body.data).toHaveLength(1);
    expect(lockedOnly.body.data[0].id).toBe(EDITOR_ID);
    expect(lockedOnly.body.data[0].isLocked).toBe(true);

    const detailRes = await request(app).get(`/api/v1/admin/users/${EDITOR_ID}`).set('Cookie', cookie);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.effectivePermissions).toContain('blogs:publish');
    expect(detailRes.body.data.workload.assignedInquiries).toBe(2);
  });

  it('unlocks locked staff accounts, resets passwords, and revokes active sessions', async () => {
    const superAuth = await loginAs('super@namastehikingtrek.com', 'SuperPass!2026');
    const adminAuth = await loginAs('admin@namastehikingtrek.com', 'AdminPass!2026');

    // Administrator cannot reset a Super Admin's password
    const forbiddenReset = await request(app)
      .post(`/api/v1/admin/users/${SUPER_ID}/reset-password`)
      .set('Cookie', adminAuth.cookie)
      .set('X-CSRF-Token', adminAuth.csrf)
      .send({ newPassword: 'NewStrongPass!2026' });
    expect(forbiddenReset.status).toBe(403);
    expect(forbiddenReset.body.error.code).toBe('SUPER_ADMIN_REQUIRED');

    // Administrator unlocks the locked editor
    const unlockRes = await request(app)
      .post(`/api/v1/admin/users/${EDITOR_ID}/unlock`)
      .set('Cookie', adminAuth.cookie)
      .set('X-CSRF-Token', adminAuth.csrf);
    expect(unlockRes.status).toBe(200);
    expect(users.get(EDITOR_ID).lockedUntil).toBeNull();
    expect(users.get(EDITOR_ID).failedLoginAttempts).toBe(0);

    // Editor logs in, then Super Admin resets editor's password -> editor's session revoked
    const editorAuth = await loginAs('editor@namastehikingtrek.com', 'EditorPass!2026');
    const resetRes = await request(app)
      .post(`/api/v1/admin/users/${EDITOR_ID}/reset-password`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf)
      .send({ newPassword: 'RotatedPass!2026' });
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.data.revokedSessions).toBe(1);
    expect(await verifyPassword(users.get(EDITOR_ID).passwordHash, 'RotatedPass!2026')).toBe(true);

    // Old editor session is now invalid
    const staleMe = await request(app).get('/api/v1/admin/auth/me').set('Cookie', editorAuth.cookie);
    expect(staleMe.status).toBe(401);
  });

  it('archives and restores staff accounts while protecting self and last super admin', async () => {
    const superAuth = await loginAs('super@namastehikingtrek.com', 'SuperPass!2026');

    // Cannot archive self
    const selfArchive = await request(app)
      .delete(`/api/v1/admin/users/${SUPER_ID}`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf);
    expect(selfArchive.status).toBe(403);
    expect(selfArchive.body.error.code).toBe('SELF_ARCHIVE_FORBIDDEN');

    // Cannot demote the last active super admin
    const demoteLast = await request(app)
      .patch(`/api/v1/admin/users/${SUPER_ID}`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf)
      .send({ roleSlugs: ['administrator'] });
    expect(demoteLast.status).toBe(403);
    expect(demoteLast.body.error.code).toBe('LAST_SUPER_ADMIN_PROTECTED');

    // Archive editor
    const archiveRes = await request(app)
      .delete(`/api/v1/admin/users/${EDITOR_ID}`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf);
    expect(archiveRes.status).toBe(200);
    expect(users.get(EDITOR_ID).deletedAt).not.toBeNull();
    expect(users.get(EDITOR_ID).isActive).toBe(false);

    // Appears under archived filter
    const archivedList = await request(app)
      .get('/api/v1/admin/users?status=archived')
      .set('Cookie', superAuth.cookie);
    expect(archivedList.status).toBe(200);
    expect(archivedList.body.data).toHaveLength(1);

    // Restore editor
    const restoreRes = await request(app)
      .post(`/api/v1/admin/users/${EDITOR_ID}/restore`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf);
    expect(restoreRes.status).toBe(200);
    expect(users.get(EDITOR_ID).deletedAt).toBeNull();
    expect(users.get(EDITOR_ID).isActive).toBe(true);
  });

  it('creates, updates, and deletes custom roles and lists team active sessions', async () => {
    const superAuth = await loginAs('super@namastehikingtrek.com', 'SuperPass!2026');
    const adminAuth = await loginAs('admin@namastehikingtrek.com', 'AdminPass!2026');

    // Create custom role
    const createRole = await request(app)
      .post('/api/v1/admin/roles')
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf)
      .send({
        name: 'SEO Specialist',
        description: 'Manages search metadata, redirects, and blog optimization.',
        permissionCodes: ['dashboard:read', 'seo:read', 'seo:manage', 'blogs:read'],
      });
    expect(createRole.status).toBe(201);
    expect(createRole.body.data.slug).toBe('seo_specialist');
    const roleId = createRole.body.data.id as string;

    // Update role permissions
    const updatePerms = await request(app)
      .patch(`/api/v1/admin/roles/${roleId}/permissions`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf)
      .send({ permissionCodes: ['dashboard:read', 'seo:read', 'seo:manage'] });
    expect(updatePerms.status).toBe(200);

    // List active sessions & revoke admin session
    const activeSessions = await request(app)
      .get('/api/v1/admin/users/sessions/active')
      .set('Cookie', superAuth.cookie);
    expect(activeSessions.status).toBe(200);
    expect(activeSessions.body.data.length).toBe(2);

    const adminSession = activeSessions.body.data.find((s: any) => s.user.id === ADMIN_ID);
    expect(adminSession).toBeTruthy();

    const revokeRes = await request(app)
      .delete(`/api/v1/admin/users/sessions/${adminSession.id}`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf);
    expect(revokeRes.status).toBe(200);

    const adminAfter = await request(app).get('/api/v1/admin/auth/me').set('Cookie', adminAuth.cookie);
    expect(adminAfter.status).toBe(401);

    // Delete unused custom role
    const delRole = await request(app)
      .delete(`/api/v1/admin/roles/${roleId}`)
      .set('Cookie', superAuth.cookie)
      .set('X-CSRF-Token', superAuth.csrf);
    expect(delRole.status).toBe(200);
  });
});
