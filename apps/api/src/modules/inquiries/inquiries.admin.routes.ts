import crypto from 'node:crypto';
import { BookingRequestStatus, InquiryStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ConflictError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';

function generateBookingReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `BKG-${datePart}-${randPart}`;
}
import {
  adminInquiriesQuerySchema,
  assignInquirySchema,
  createInquiryNoteSchema,
  inquiryIdParamSchema,
  updateInquirySchema,
  updateInquiryStatusSchema,
} from './inquiries.validator';

export function createAdminInquiriesRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('inquiries:read'), validate({ query: adminInquiriesQuerySchema }), async (req, res, next) => {
    try {
      const { page, limit, status, source, assignedToId, q } = req.query as any;
      const { skip, take } = getPaginationOffsets(page, limit);

      const where = {
        deletedAt: null,
        ...(status ? { status } : {}),
        ...(source ? { source } : {}),
        ...(assignedToId ? { assignedToId } : {}),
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
        prisma.inquiry.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          include: {
            assignedTo: { select: { id: true, fullName: true, email: true } },
            trekkingPackage: { select: { id: true, title: true, slug: true } },
            tourPackage: { select: { id: true, title: true, slug: true } },
            _count: { select: { notes: true } },
          },
        }),
        prisma.inquiry.count({ where }),
      ]);

      sendSuccess(res, rows, 200, buildPaginationMeta(page, limit, total));
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', requirePermission('inquiries:read'), validate({ params: inquiryIdParamSchema }), async (req, res, next) => {
    try {
      const inquiry = await prisma.inquiry.findFirst({
        where: { id: String(req.params.id), deletedAt: null },
        include: {
          assignedTo: { select: { id: true, fullName: true, email: true } },
          trekkingPackage: { select: { id: true, title: true, slug: true } },
          tourPackage: { select: { id: true, title: true, slug: true } },
          notes: {
            orderBy: { createdAt: 'desc' },
            include: { author: { select: { id: true, fullName: true } } },
          },
          assignments: {
            orderBy: { assignedAt: 'desc' },
            include: {
              assignedTo: { select: { id: true, fullName: true } },
              assignedBy: { select: { id: true, fullName: true } },
            },
          },
        },
      });
      if (!inquiry) throw new NotFoundError('Inquiry not found', 'INQUIRY_NOT_FOUND');
      sendSuccess(res, inquiry);
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/:id',
    requirePermission('inquiries:update'),
    validate({ params: inquiryIdParamSchema, body: updateInquirySchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.inquiry.findFirst({ where: { id, deletedAt: null } });
        if (!existing) throw new NotFoundError('Inquiry not found', 'INQUIRY_NOT_FOUND');

        const parsedDate =
          req.body.preferredTravelDate === null
            ? null
            : req.body.preferredTravelDate && !Number.isNaN(Date.parse(req.body.preferredTravelDate))
              ? new Date(req.body.preferredTravelDate)
              : undefined;

        const updated = await prisma.inquiry.update({
          where: { id },
          data: {
            ...(req.body.customerName !== undefined ? { customerName: req.body.customerName } : {}),
            ...(req.body.email !== undefined ? { email: req.body.email.toLowerCase() } : {}),
            ...(req.body.phone !== undefined ? { phone: req.body.phone } : {}),
            ...(req.body.country !== undefined ? { country: req.body.country } : {}),
            ...(req.body.packageNameSnapshot !== undefined ? { packageNameSnapshot: req.body.packageNameSnapshot } : {}),
            ...(parsedDate !== undefined ? { preferredTravelDate: parsedDate } : {}),
            ...(req.body.travelerCount !== undefined ? { travelerCount: req.body.travelerCount } : {}),
            ...(req.body.message !== undefined ? { message: req.body.message } : {}),
            ...(req.body.status !== undefined ? { status: req.body.status } : {}),
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'inquiries.update',
          entityType: 'inquiry',
          entityId: id,
          summary: `Edited details for inquiry ${existing.referenceCode}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id/status',
    requirePermission('inquiries:update'),
    validate({ params: inquiryIdParamSchema, body: updateInquiryStatusSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.inquiry.findFirst({ where: { id, deletedAt: null } });
        if (!existing) throw new NotFoundError('Inquiry not found', 'INQUIRY_NOT_FOUND');

        const updated = await prisma.inquiry.update({
          where: { id },
          data: { status: req.body.status },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'inquiries.status_change',
          entityType: 'inquiry',
          entityId: id,
          summary: `Changed inquiry ${existing.referenceCode} status from ${existing.status} to ${req.body.status}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id/assign',
    requirePermission('inquiries:assign'),
    validate({ params: inquiryIdParamSchema, body: assignInquirySchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.inquiry.findFirst({ where: { id, deletedAt: null } });
        if (!existing) throw new NotFoundError('Inquiry not found', 'INQUIRY_NOT_FOUND');

        const now = new Date();
        const updated = await prisma.$transaction(async (tx) => {
          await tx.inquiryAssignment.updateMany({
            where: { inquiryId: id, unassignedAt: null },
            data: { unassignedAt: now },
          });

          if (req.body.assignedToId) {
            await tx.inquiryAssignment.create({
              data: {
                inquiryId: id,
                assignedToId: req.body.assignedToId,
                assignedById: req.auth!.user.id,
              },
            });
          }

          return tx.inquiry.update({
            where: { id },
            data: { assignedToId: req.body.assignedToId },
          });
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'inquiries.assign',
          entityType: 'inquiry',
          entityId: id,
          summary: `Updated assignment for inquiry ${existing.referenceCode}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/notes',
    requirePermission('inquiries:update'),
    validate({ params: inquiryIdParamSchema, body: createInquiryNoteSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.inquiry.findFirst({ where: { id, deletedAt: null } });
        if (!existing) throw new NotFoundError('Inquiry not found', 'INQUIRY_NOT_FOUND');

        const note = await prisma.inquiryNote.create({
          data: {
            inquiryId: id,
            authorId: req.auth!.user.id,
            note: req.body.note,
            isInternal: req.body.isInternal,
          },
          include: { author: { select: { id: true, fullName: true } } },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'inquiries.add_note',
          entityType: 'inquiry',
          entityId: id,
          summary: `Added internal note to inquiry ${existing.referenceCode}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendCreated(res, note);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/convert-to-booking',
    requirePermission('inquiries:update', 'bookings:update'),
    validate({ params: inquiryIdParamSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.inquiry.findFirst({
          where: { id, deletedAt: null },
          include: { bookingRequests: { where: { deletedAt: null }, select: { id: true, referenceCode: true } } },
        });
        if (!existing) throw new NotFoundError('Inquiry not found', 'INQUIRY_NOT_FOUND');

        if (existing.bookingRequests.length > 0) {
          throw new ConflictError(
            `This inquiry is already linked to booking ${existing.bookingRequests[0].referenceCode}`,
            'BOOKING_ALREADY_EXISTS'
          );
        }

        const booking = await prisma.$transaction(async (tx) => {
          const created = await tx.bookingRequest.create({
            data: {
              referenceCode: generateBookingReference(),
              inquiryId: existing.id,
              trekkingPackageId: existing.trekkingPackageId,
              tourPackageId: existing.tourPackageId,
              customerName: existing.customerName,
              email: existing.email,
              phone: existing.phone,
              country: existing.country,
              preferredStartDate: existing.preferredTravelDate,
              travelerCount: existing.travelerCount ?? 1,
              specialRequests: existing.message,
              status: BookingRequestStatus.REVIEWING,
              assignedToId: existing.assignedToId ?? req.auth!.user.id,
            },
          });

          await tx.inquiry.update({
            where: { id: existing.id },
            data: { status: InquiryStatus.CONFIRMED },
          });

          await tx.inquiryNote.create({
            data: {
              inquiryId: existing.id,
              authorId: req.auth!.user.id,
              note: `Converted to booking request ${created.referenceCode}.`,
              isInternal: true,
            },
          });

          return created;
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'inquiries.convert_to_booking',
          entityType: 'booking_request',
          entityId: booking.id,
          summary: `Converted inquiry ${existing.referenceCode} into booking ${booking.referenceCode}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendCreated(res, booking);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete('/:id', requirePermission('inquiries:delete'), validate({ params: inquiryIdParamSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.inquiry.findFirst({ where: { id, deletedAt: null } });
      if (!existing) throw new NotFoundError('Inquiry not found', 'INQUIRY_NOT_FOUND');

      await prisma.inquiry.update({ where: { id }, data: { deletedAt: new Date() } });
      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
