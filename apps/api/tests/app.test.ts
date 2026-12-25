import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createApp } from '../src/app';
import { loadEnv } from '../src/config/env';
import { errorHandler } from '../src/middleware/errorHandler';
import { validate } from '../src/middleware/validate';

describe('E01 Backend Foundation', () => {
  const app = createApp({
    corsAllowedOrigins: ['https://www.namastehikingtrek.com', 'https://admin.namastehikingtrek.com'],
  });

  it('GET /health returns 200 with service metadata and X-Request-Id', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.service).toBe('nht-api');
  });

  it('GET /health/ready returns 200 when checks pass and 503 when a dependency fails', async () => {
    const healthyApp = createApp({
      readinessChecks: [{ name: 'database', check: async () => true }],
    });
    const okRes = await request(healthyApp).get('/health/ready');
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.status).toBe('ready');
    expect(okRes.body.data.checks.database).toBe('ok');

    const unhealthyApp = createApp({
      readinessChecks: [{ name: 'database', check: async () => false }],
    });
    const failRes = await request(unhealthyApp).get('/health/ready');
    expect(failRes.status).toBe(503);
    expect(failRes.body.success).toBe(false);
    expect(failRes.body.checks.database).toBe('degraded');
  });

  it('GET /api/v1 returns API metadata and OpenAPI spec is served at /api/v1/openapi.json', async () => {
    const rootRes = await request(app).get('/api/v1');
    expect(rootRes.status).toBe(200);
    expect(rootRes.body.data.prefix).toBe('/api/v1');

    const specRes = await request(app).get('/api/v1/openapi.json');
    expect(specRes.status).toBe(200);
    expect(specRes.body.openapi).toBe('3.1.0');
    expect(specRes.body.info.title).toBe('Namaste Hiking Trek API');
  });

  it('enforces explicit CORS allowlist and rejects unauthorized origins', async () => {
    const allowedRes = await request(app)
      .get('/health')
      .set('Origin', 'https://admin.namastehikingtrek.com');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('https://admin.namastehikingtrek.com');
    expect(allowedRes.headers['access-control-allow-credentials']).toBe('true');

    const deniedRes = await request(app)
      .get('/health')
      .set('Origin', 'https://evil.example.com');
    expect(deniedRes.status).toBe(403);
    expect(deniedRes.body.success).toBe(false);
    expect(deniedRes.body.error.code).toBe('CORS_ORIGIN_DENIED');
  });

  it('returns standardized 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Route GET /api/v1/does-not-exist not found',
      },
    });
  });

  it('returns 400 INVALID_JSON on malformed JSON payloads', async () => {
    const res = await request(app)
      .post('/api/v1/test-json')
      .set('Content-Type', 'application/json')
      .send('{"broken":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('validate middleware rejects invalid payloads with structured Zod error details', async () => {
    const mini = express();
    mini.use(express.json());
    mini.post(
      '/echo',
      validate({
        body: z.object({ email: z.string().email(), travelers: z.number().int().min(1) }),
      }),
      (req, res) => res.json({ success: true, data: req.body })
    );
    mini.use(errorHandler);

    const bad = await request(mini).post('/echo').send({ email: 'not-an-email', travelers: 0 });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('VALIDATION_ERROR');
    expect(bad.body.error.details.length).toBe(2);

    const good = await request(mini).post('/echo').send({ email: 'trekker@example.com', travelers: 2 });
    expect(good.status).toBe(200);
    expect(good.body.data).toEqual({ email: 'trekker@example.com', travelers: 2 });
  });

  it('loadEnv rejects weak session secrets or wildcard CORS in production', () => {
    expect(() =>
      loadEnv({
        NODE_ENV: 'production',
        SESSION_SECRET: 'dev-only-insecure-session-secret-change-me-in-production-123456',
      })
    ).toThrow(/SESSION_SECRET/);

    expect(() =>
      loadEnv({
        NODE_ENV: 'production',
        SESSION_SECRET: 'a-very-strong-production-secret-key-with-more-than-32-chars-9999',
        CORS_ALLOWED_ORIGINS: '*',
      })
    ).toThrow(/wildcard/i);
  });
});
