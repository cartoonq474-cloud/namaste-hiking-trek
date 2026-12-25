import { BookingRequestStatus, InquiryStatus, PublicationStatus } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requirePermission } from '../../middleware/rbac';
import { sendSuccess } from '../../utils/response';

export function createDashboardRouter(): Router {
  const router = Router();

  router.use(requireAuth, requirePermission('dashboard:read'));

  router.get('/stats', async (_req, res, next) => {
    try {
      const [
        publishedTrekPackages,
        draftTrekPackages,
        publishedTourPackages,
        draftTourPackages,
        publishedBlogs,
        draftBlogs,
        totalDestinations,
        totalRegions,
        newInquiries,
        pendingInquiries,
        pendingBookingRequests,
        recentActivity,
      ] = await Promise.all([
        prisma.trekkingPackage.count({ where: { status: PublicationStatus.PUBLISHED, deletedAt: null } }),
        prisma.trekkingPackage.count({ where: { status: PublicationStatus.DRAFT, deletedAt: null } }),
        prisma.tourPackage.count({ where: { status: PublicationStatus.PUBLISHED, deletedAt: null } }),
        prisma.tourPackage.count({ where: { status: PublicationStatus.DRAFT, deletedAt: null } }),
        prisma.blogPost.count({ where: { status: PublicationStatus.PUBLISHED, deletedAt: null } }),
        prisma.blogPost.count({ where: { status: PublicationStatus.DRAFT, deletedAt: null } }),
        prisma.destination.count({ where: { deletedAt: null } }),
        prisma.region.count({ where: { deletedAt: null } }),
        prisma.inquiry.count({ where: { status: InquiryStatus.NEW, deletedAt: null } }),
        prisma.inquiry.count({
          where: {
            status: {
              in: [InquiryStatus.NEW, InquiryStatus.CONTACTED, InquiryStatus.IN_PROGRESS, InquiryStatus.QUOTED],
            },
            deletedAt: null,
          },
        }),
        prisma.bookingRequest.count({
          where: {
            status: { in: [BookingRequestStatus.PENDING, BookingRequestStatus.REVIEWING] },
            deletedAt: null,
          },
        }),
        prisma.activityLog.findMany({
          take: 15,
          orderBy: { createdAt: 'desc' },
          include: {
            actor: { select: { id: true, fullName: true, email: true } },
          },
        }),
      ]);

      sendSuccess(res, {
        counts: {
          publishedPackages: publishedTrekPackages + publishedTourPackages,
          draftPackages: draftTrekPackages + draftTourPackages,
          publishedTrekPackages,
          draftTrekPackages,
          publishedTourPackages,
          draftTourPackages,
          publishedBlogs,
          draftBlogs,
          totalDestinations,
          totalRegions,
          newInquiries,
          pendingInquiries,
          pendingBookingRequests,
        },
        recentActivity: recentActivity.map((log) => ({
          id: log.id,
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          summary: log.summary,
          createdAt: log.createdAt,
          actor: log.actor,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
