import { PrismaClient } from '@prisma/client';
import { env } from './env';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const PRISMA_TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 30_000,
} as const;

function resolveDatabaseUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    const currentLimit = Number(parsed.searchParams.get('connection_limit'));
    if (!Number.isFinite(currentLimit) || currentLimit < 15) {
      parsed.searchParams.set('connection_limit', '15');
    }
    const currentTimeout = Number(parsed.searchParams.get('pool_timeout'));
    if (!Number.isFinite(currentTimeout) || currentTimeout < 20) {
      parsed.searchParams.set('pool_timeout', '20');
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

const resolvedDbUrl = resolveDatabaseUrl(env.DATABASE_URL);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedDbUrl ? { datasources: { db: { url: resolvedDbUrl } } } : {}),
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    transactionOptions: PRISMA_TRANSACTION_OPTIONS,
  });

globalForPrisma.prisma = prisma;

export async function checkDatabaseHealth(): Promise<boolean> {
  if (!env.DATABASE_URL) {
    return false;
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
