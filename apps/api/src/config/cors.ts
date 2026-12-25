import type { CorsOptions } from 'cors';
import { env } from './env';
import { ForbiddenError } from '../utils/httpError';

export function buildCorsOptions(allowedOrigins: string[] = env.CORS_ALLOWED_ORIGINS): CorsOptions {
  const allowSet = new Set(allowedOrigins.map((o) => o.toLowerCase()));

  return {
    origin(origin, callback) {
      // Allow server-to-server / curl / same-origin requests without an Origin header
      if (!origin) {
        return callback(null, true);
      }
      if (allowSet.has(origin.toLowerCase())) {
        return callback(null, true);
      }
      return callback(new ForbiddenError(`Origin '${origin}' is not allowed by CORS policy`, 'CORS_ORIGIN_DENIED'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 600,
  };
}
