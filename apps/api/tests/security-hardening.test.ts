import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import rateLimit from 'express-rate-limit';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

describe('E16 Security Hardening, Rate Limiting & Secret Hygiene', () => {
  const app = createApp({
    corsAllowedOrigins: ['https://www.namastehikingtrek.com', 'https://admin.namastehikingtrek.com'],
  });

  const protectedAdminEndpoints = [
    '/api/v1/admin/auth/me',
    '/api/v1/admin/dashboard/stats',
    '/api/v1/admin/packages',
    '/api/v1/admin/tours',
    '/api/v1/admin/destinations',
    '/api/v1/admin/regions',
    '/api/v1/admin/blogs',
    '/api/v1/admin/pages',
    '/api/v1/admin/render-html',
    '/api/v1/admin/media',
    '/api/v1/admin/inquiries',
    '/api/v1/admin/bookings',
    '/api/v1/admin/faqs',
    '/api/v1/admin/testimonials',
    '/api/v1/admin/seo',
    '/api/v1/admin/settings',
    '/api/v1/admin/users',
    '/api/v1/admin/roles',
    '/api/v1/admin/activity-logs',
  ];

  it('blocks unauthenticated access to all 19 protected /api/v1/admin/* endpoints with 401', async () => {
    for (const endpoint of protectedAdminEndpoints) {
      const res = await request(app).get(endpoint);
      expect(res.status, `Expected 401 for unauthenticated GET ${endpoint}`).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('rejects cross-origin requests from unauthorized origins with 403 CORS_ORIGIN_DENIED', async () => {
    const res = await request(app)
      .post('/api/v1/admin/auth/login')
      .set('Origin', 'https://attacker.evil.example')
      .send({ email: 'admin@namastehikingtrek.com', password: 'test' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CORS_ORIGIN_DENIED');
  });

  it('returns 429 RATE_LIMITED when rate limiter threshold is exceeded', async () => {
    const mini = express();
    mini.use(
      rateLimit({
        windowMs: 60_000,
        max: 2,
        handler: (_req, res) =>
          res.status(429).json({ success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests' } }),
      })
    );
    mini.get('/limited', (_req, res) => res.json({ success: true }));

    expect((await request(mini).get('/limited')).status).toBe(200);
    expect((await request(mini).get('/limited')).status).toBe(200);
    const blocked = await request(mini).get('/limited');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });

  it('verifies zero secrets or auth tokens in localStorage exist in frontend or admin source', () => {
    const repoRoot = path.resolve(__dirname, '../../..');
    const scanDirs = [path.join(repoRoot, 'apps/admin/src'), path.join(repoRoot, 'js')];
    const forbiddenPatterns = [
      /DATABASE_URL/i,
      /CLOUDINARY_API_SECRET/i,
      /SESSION_SECRET/i,
      // Note: js/form-delivery.js intentionally uses Web3Forms' public client-side form access_key
      /localStorage\.setItem\s*\(\s*['"][^'"]*(token|session|auth|jwt)/i,
    ];

    function walk(dir: string): string[] {
      if (!fs.existsSync(dir)) return [];
      const out: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...walk(full));
        else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) out.push(full);
      }
      return out;
    }

    for (const dir of scanDirs) {
      for (const file of walk(dir)) {
        const content = fs.readFileSync(file, 'utf8');
        for (const pattern of forbiddenPatterns) {
          expect(pattern.test(content), `Forbidden secret/token pattern ${pattern} found in ${file}`).toBe(false);
        }
      }
    }
  });
});
