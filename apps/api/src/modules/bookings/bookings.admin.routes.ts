import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';
import { sendNoContent, sendSuccess } from '../../utils/response';
import {
  adminBookingsQuerySchema,
  bookingIdParamSchema,
  updateBookingRequestSchema,
} from './bookings.validator';

export function createAdminBookingsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('bookings:read'), validate({ query: adminBookingsQuerySchema }), async (req, res, next) => {
    try {
      const { page, limit, status, q } = req.query as any;
      const { skip, take } = getPaginationOffsets(page, limit);
      const where = {
        deletedAt: null,
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { customerName: { contains: q, mode: 'insensitive' as const } },
                { email: { contains: q, mode: 'insensitive' as const } },
                { referenceCode: { contains: q, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.bookingRequest.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          include: {
            trekkingPackage: { select: { id: true, title: true, slug: true } },
            tourPackage: { select: { id: true, title: true, slug: true } },
            inquiry: { select: { id: true, referenceCode: true } },
            assignedTo: { select: { id: true, fullName: true } },
          },
        }),
        prisma.bookingRequest.count({ where }),
      ]);

      sendSuccess(res, rows, 200, buildPaginationMeta(page, limit, total));
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/:id',
    requirePermission('bookings:update'),
    validate({ params: bookingIdParamSchema, body: updateBookingRequestSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.bookingRequest.findFirst({ where: { id, deletedAt: null } });
        if (!existing) throw new NotFoundError('Booking request not found', 'BOOKING_NOT_FOUND');

        const parsedDate =
          req.body.preferredStartDate === null
            ? null
            : req.body.preferredStartDate && !Number.isNaN(Date.parse(req.body.preferredStartDate))
              ? new Date(req.body.preferredStartDate)
              : undefined;

        const updated = await prisma.bookingRequest.update({
          where: { id },
          data: {
            ...(req.body.customerName !== undefined ? { customerName: req.body.customerName } : {}),
            ...(req.body.phone !== undefined ? { phone: req.body.phone } : {}),
            ...(req.body.country !== undefined ? { country: req.body.country } : {}),
            ...(req.body.status !== undefined ? { status: req.body.status } : {}),
            ...(req.body.quotedPriceAmount !== undefined
              ? {
                  quotedPriceAmount:
                    req.body.quotedPriceAmount === null
                      ? null
                      : new Prisma.Decimal(req.body.quotedPriceAmount),
                }
              : {}),
            ...(req.body.currency !== undefined ? { currency: req.body.currency } : {}),
            ...(req.body.assignedToId !== undefined ? { assignedToId: req.body.assignedToId } : {}),
            ...(req.body.inquiryId !== undefined ? { inquiryId: req.body.inquiryId } : {}),
            ...(parsedDate !== undefined ? { preferredStartDate: parsedDate } : {}),
            ...(req.body.travelerCount !== undefined ? { travelerCount: req.body.travelerCount } : {}),
            ...(req.body.specialRequests !== undefined ? { specialRequests: req.body.specialRequests } : {}),
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'bookings.update',
          entityType: 'booking_request',
          entityId: id,
          summary: `Updated booking request ${existing.referenceCode}`,
          metadata: { status: req.body.status, quotedPriceAmount: req.body.quotedPriceAmount },
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete('/:id', requirePermission('bookings:delete'), validate({ params: bookingIdParamSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.bookingRequest.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('Booking request not found', 'BOOKING_NOT_FOUND');

      await prisma.bookingRequest.update({ where: { id }, data: { deletedAt: new Date() } });
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
