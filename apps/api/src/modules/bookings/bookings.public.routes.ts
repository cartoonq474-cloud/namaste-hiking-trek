import crypto from 'node:crypto';
import { BookingRequestStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { publicSubmissionLimiter } from '../../middleware/rateLimit';
import { validate } from '../../middleware/validate';
import { sendCreated, sendSuccess } from '../../utils/response';
import { publicBookingRequestSchema } from './bookings.validator';

function generateBookingReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `BKG-${datePart}-${randPart}`;
}

export function createPublicBookingsRouter(): Router {
  const router = Router();

  router.post('/', publicSubmissionLimiter, validate({ body: publicBookingRequestSchema }), async (req, res, next) => {
    try {
      if (req.body._honey && String(req.body._honey).trim() !== '') {
        sendSuccess(res, { received: true }, 202);
        return;
      }

      let trekkingPackageId = req.body.trekkingPackageId ?? null;
      let tourPackageId = req.body.tourPackageId ?? null;

      if (!trekkingPackageId && !tourPackageId && req.body.packageSlug) {
        const trek = await prisma.trekkingPackage.findUnique({
          where: { slug: req.body.packageSlug },
          select: { id: true },
        });
        if (trek) {
          trekkingPackageId = trek.id;
        } else {
          const tour = await prisma.tourPackage.findUnique({
            where: { slug: req.body.packageSlug },
            select: { id: true },
          });
          if (tour) tourPackageId = tour.id;
        }
      }

      const parsedDate =
        req.body.preferredStartDate && !Number.isNaN(Date.parse(req.body.preferredStartDate))
          ? new Date(req.body.preferredStartDate)
          : null;

      const created = await prisma.bookingRequest.create({
        data: {
          referenceCode: generateBookingReference(),
          trekkingPackageId,
          tourPackageId,
          customerName: req.body.customerName,
          email: req.body.email.toLowerCase(),
          phone: req.body.phone ?? null,
          country: req.body.country ?? null,
          preferredStartDate: parsedDate,
          travelerCount: req.body.travelerCount,
          specialRequests: req.body.specialRequests ?? null,
          status: BookingRequestStatus.PENDING,
          currency: 'USD',
        },
        select: {
          id: true,
          referenceCode: true,
          status: true,
          createdAt: true,
        },
      });

      sendCreated(res, created);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
