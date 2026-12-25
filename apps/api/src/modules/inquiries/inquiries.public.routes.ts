import crypto from 'node:crypto';
import { InquiryStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { publicSubmissionLimiter } from '../../middleware/rateLimit';
import { validate } from '../../middleware/validate';
import { sha256Hex } from '../../utils/crypto';
import { sendCreated, sendSuccess } from '../../utils/response';
import { publicInquirySchema } from './inquiries.validator';

function generateInquiryReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `INQ-${datePart}-${randPart}`;
}

export function createPublicInquiriesRouter(): Router {
  const router = Router();

  router.post('/', publicSubmissionLimiter, validate({ body: publicInquirySchema }), async (req, res, next) => {
    try {
      // Silent honeypot drop for bots
      if (req.body._honey && String(req.body._honey).trim() !== '') {
        sendSuccess(res, { received: true }, 202);
        return;
      }

      let trekkingPackageId = req.body.trekkingPackageId ?? null;
      let tourPackageId = req.body.tourPackageId ?? null;
      let packageNameSnapshot = req.body.packageNameSnapshot ?? null;

      if (!trekkingPackageId && !tourPackageId && req.body.packageSlug) {
        const trek = await prisma.trekkingPackage.findUnique({
          where: { slug: req.body.packageSlug },
          select: { id: true, title: true },
        });
        if (trek) {
          trekkingPackageId = trek.id;
          packageNameSnapshot = packageNameSnapshot || trek.title;
        } else {
          const tour = await prisma.tourPackage.findUnique({
            where: { slug: req.body.packageSlug },
            select: { id: true, title: true },
          });
          if (tour) {
            tourPackageId = tour.id;
            packageNameSnapshot = packageNameSnapshot || tour.title;
          }
        }
      }

      const parsedDate =
        req.body.preferredTravelDate && !Number.isNaN(Date.parse(req.body.preferredTravelDate))
          ? new Date(req.body.preferredTravelDate)
          : null;

      const created = await prisma.inquiry.create({
        data: {
          referenceCode: generateInquiryReference(),
          customerName: req.body.customerName,
          email: req.body.email.toLowerCase(),
          phone: req.body.phone ?? null,
          country: req.body.country ?? null,
          trekkingPackageId,
          tourPackageId,
          packageNameSnapshot,
          preferredTravelDate: parsedDate,
          travelerCount: req.body.travelerCount ?? null,
          message: req.body.message,
          source: req.body.source,
          sourcePageUrl: req.body.sourcePageUrl ?? null,
          status: InquiryStatus.NEW,
          ipHash: req.ip ? sha256Hex(req.ip) : null,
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
