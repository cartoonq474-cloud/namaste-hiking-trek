import pino from 'pino';
import { env } from './env';

export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.passwordHash',
      '*.password_hash',
      '*.sessionToken',
      '*.session_token',
      '*.token',
      '*.apiSecret',
      '*.CLOUDINARY_API_SECRET',
    ],
    censor: '[REDACTED]',
  },
  base: {
    service: 'nht-api',
    env: env.NODE_ENV,
    version: env.APP_VERSION,
  },
});
