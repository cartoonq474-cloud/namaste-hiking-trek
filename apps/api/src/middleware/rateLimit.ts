import rateLimit from 'express-rate-limit';
import { env } from '../config/env';

function buildLimiter(windowMs: number, max: number, message: string) {
  return rateLimit({
    windowMs,
    max: env.NODE_ENV === 'test' ? max * 100 : max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message,
        },
      });
    },
  });
}

export const generalApiLimiter = buildLimiter(
  15 * 60 * 1000,
  300,
  'Too many API requests, please try again shortly.'
);

export const publicSubmissionLimiter = buildLimiter(
  15 * 60 * 1000,
  15,
  'Too many form submissions from this address. Please wait a few minutes or contact us via WhatsApp.'
);

export const authLoginLimiter = buildLimiter(
  15 * 60 * 1000,
  10,
  'Too many login attempts. Please wait 15 minutes before trying again.'
);
