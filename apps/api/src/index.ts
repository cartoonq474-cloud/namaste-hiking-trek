import { createApp } from './app';
import { checkDatabaseHealth } from './config/prisma';

const app = createApp({
  readinessChecks: [{ name: 'database', check: checkDatabaseHealth }],
});

export default app;
