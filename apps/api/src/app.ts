import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { buildCorsOptions } from './config/cors';
import { env } from './config/env';
import { logger } from './config/logger';
import { checkDatabaseHealth } from './config/prisma';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requestIdMiddleware } from './middleware/requestId';
import { createHealthRouter, type ReadinessCheck } from './routes/health.routes';
import { createApiV1Router } from './routes/index';
import { createLiveHtmlRouter } from './modules/html-renderer/live-html.routes';
import { sendSuccess } from './utils/response';

export interface CreateAppOptions {
  readinessChecks?: ReadinessCheck[];
  corsAllowedOrigins?: string[];
}

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();

  app.disable('x-powered-by');
  if (env.TRUST_PROXY) {
    app.set('trust proxy', 1);
  }

  app.use(requestIdMiddleware);
  app.use(
    helmet({
      contentSecurityPolicy: env.ENABLE_API_DOCS ? false : undefined,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(cors(buildCorsOptions(options.corsAllowedOrigins)));
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.use(
    pinoHttp({
      logger,
      customProps: (req) => ({ requestId: req.requestId }),
      autoLogging: env.NODE_ENV !== 'test',
    })
  );

  app.get('/', (_req, res) => {
    sendSuccess(res, {
      service: 'nht-api',
      status: 'ok',
      version: env.APP_VERSION,
      health: '/health',
      ready: '/health/ready',
      api: '/api/v1',
    });
  });

  app.use('/health', createHealthRouter(options.readinessChecks));
  app.use('/live-html', createLiveHtmlRouter());
  app.use('/api/v1', createApiV1Router());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp({
  readinessChecks: [{ name: 'database', check: checkDatabaseHealth }],
});

export default app;
