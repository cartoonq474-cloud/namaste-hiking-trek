import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { buildPaginationMeta, getPaginationOffsets, paginationQuerySchema } from '../../utils/pagination';
import { sendSuccess } from '../../utils/response';

const activityLogQuerySchema = paginationQuerySchema.extend({
  entityType: z.string().trim().max(80).optional(),
  action: z.string().trim().max(100).optional(),
  actorId: z.string().uuid().optional(),
});

export function createActivityLogsRouter(): Router {
  const router = Router();

  router.use(requireAuth, requirePermission('activity_logs:read'));

  router.get('/', validate({ query: activityLogQuerySchema }), async (req, res, next) => {
    try {
      const { page, limit, entityType, action, actorId } = req.query as unknown as {
        page: number;
        limit: number;
        entityType?: string;
        action?: string;
        actorId?: string;
      };
      const { skip, take } = getPaginationOffsets(page, limit);
      const where = {
        ...(entityType ? { entityType } : {}),
        ...(action ? { action: { contains: action, mode: 'insensitive' as const } } : {}),
        ...(actorId ? { actorId } : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.activityLog.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          include: {
            actor: { select: { id: true, fullName: true, email: true } },
          },
        }),
        prisma.activityLog.count({ where }),
      ]);

      sendSuccess(res, rows, 200, buildPaginationMeta(page, limit, total));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
