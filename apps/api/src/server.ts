import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { checkDatabaseHealth, disconnectDatabase } from './config/prisma';

const app = createApp({
  readinessChecks: [{ name: 'database', check: checkDatabaseHealth }],
});

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'Namaste Hiking Trek API listening');
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    logger.error(
      { port: env.PORT },
      `Port ${env.PORT} is already in use. Stop the process using port ${env.PORT} or set a different PORT in apps/api/.env.`
    );
  } else {
    logger.error({ err }, 'HTTP server error');
  }
  process.exit(1);
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Received shutdown signal, closing HTTP server');
  server.close(async (err) => {
    if (err) {
      logger.error({ err }, 'Error while closing HTTP server');
      process.exit(1);
    }
    try {
      await disconnectDatabase();
      logger.info('Database disconnected and HTTP server closed cleanly');
      process.exit(0);
    } catch (dbErr) {
      logger.error({ err: dbErr }, 'Error disconnecting database');
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
