import crypto from 'node:crypto';
import argon2 from 'argon2';
import type { CookieOptions } from 'express';
import { env } from '../config/env';

export async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, {
    type: argon2.argon2id,
    memoryCost: env.NODE_ENV === 'test' ? 1024 : 65536,
    timeCost: env.NODE_ENV === 'test' ? 2 : 3,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function computeCsrfToken(sessionId: string, csrfSecret: string): string {
  return crypto
    .createHmac('sha256', env.SESSION_SECRET)
    .update(`${sessionId}:${csrfSecret}`)
    .digest('hex');
}

export function verifyCsrfToken(provided: string | undefined, sessionId: string, csrfSecret: string): boolean {
  if (!provided || typeof provided !== 'string') return false;
  const expected = computeCsrfToken(sessionId, csrfSecret);
  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function getSessionCookieOptions(maxAgeMs?: number): CookieOptions {
  const isHttpsEnv = env.NODE_ENV === 'production' || env.NODE_ENV === 'staging';
  const opts: CookieOptions = {
    httpOnly: true,
    secure: isHttpsEnv || env.COOKIE_SAME_SITE === 'none',
    sameSite: env.COOKIE_SAME_SITE,
    path: '/api/v1/admin',
  };
  if (env.COOKIE_DOMAIN) {
    opts.domain = env.COOKIE_DOMAIN;
  }
  if (typeof maxAgeMs === 'number') {
    opts.maxAge = maxAgeMs;
  }
  return opts;
}
