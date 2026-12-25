import { Router } from 'express';
import { env } from '../config/env';
import { sendSuccess } from '../utils/response';

export interface ReadinessCheck {
  name: string;
  check: () => Promise<boolean>;
}

export function createHealthRouter(readinessChecks: ReadinessCheck[] = []): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    sendSuccess(res, {
      status: 'ok',
      service: 'nht-api',
      version: env.APP_VERSION,
      environment: env.NODE_ENV,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/ready', async (_req, res) => {
    const results: Record<string, 'ok' | 'degraded'> = {};
    let allHealthy = true;

    for (const item of readinessChecks) {
      try {
        const ok = await item.check();
        results[item.name] = ok ? 'ok' : 'degraded';
        if (!ok) allHealthy = false;
      } catch {
        results[item.name] = 'degraded';
        allHealthy = false;
      }
    }

    if (!allHealthy) {
      res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'One or more dependencies are unavailable',
        },
        checks: results,
      });
      return;
    }

    sendSuccess(res, {
      status: 'ready',
      checks: results,
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
