import dotenv from 'dotenv';
import { z } from 'zod';

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  dotenv.config({ override: true });
}

const booleanFromString = z
  .union([z.boolean(), z.string()])
  .transform((val) => {
    if (typeof val === 'boolean') return val;
    return ['true', '1', 'yes'].includes(val.toLowerCase().trim());
  });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  APP_VERSION: z.string().min(1).default('0.1.0'),
  TRUST_PROXY: booleanFromString.default(false),

  PUBLIC_ORIGIN: z.string().url().default('http://localhost:5500'),
  ADMIN_ORIGIN: z.string().url().default('http://localhost:5173'),
  API_ORIGIN: z.string().url().default('http://localhost:4000'),
  CORS_ALLOWED_ORIGINS: z
    .string()
    .default('http://localhost:5500,http://localhost:5173')
    .transform((raw) =>
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),

  SESSION_SECRET: z
    .string()
    .min(32, 'SESSION_SECRET must be at least 32 characters')
    .default('dev-only-insecure-session-secret-change-me-in-production-123456'),
  COOKIE_NAME: z.string().min(1).default('nht_sid'),
  COOKIE_DOMAIN: z.string().optional().default(''),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  SESSION_IDLE_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(8),
  SESSION_MAX_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),

  DATABASE_URL: z.string().optional().default(''),
  DIRECT_URL: z.string().optional().default(''),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),

  ENABLE_API_DOCS: booleanFromString.default(true),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join('.') || 'env'}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const data = parsed.data;
  if (data.NODE_ENV === 'production') {
    if (data.SESSION_SECRET.startsWith('dev-only-') || data.SESSION_SECRET.startsWith('change-me-')) {
      throw new Error('Invalid environment configuration: SESSION_SECRET must be set to a strong secret in production');
    }
    if (data.CORS_ALLOWED_ORIGINS.includes('*')) {
      throw new Error('Invalid environment configuration: wildcard (*) CORS origin is forbidden in production');
    }
  }

  return data;
}

export const env: Env = loadEnv();
