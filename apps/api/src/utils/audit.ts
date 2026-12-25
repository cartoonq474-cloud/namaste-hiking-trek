import type { Prisma } from '@prisma/client';
import { logger } from '../config/logger';
import { prisma } from '../config/prisma';

export interface AuditLogInput {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function recordActivityLog(input: AuditLogInput): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        actorId: input.actorId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        summary: input.summary,
        metadataJson: input.metadata,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ? input.userAgent.slice(0, 512) : null,
      },
    });
  } catch (err) {
    logger.warn({ err, action: input.action, entityType: input.entityType }, 'Failed to persist activity log');
  }
}
