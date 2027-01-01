import { SeoEntityType } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { sendSuccess } from '../../utils/response';

interface SearchResultItem {
  id: string;
  type: 'trek' | 'tour' | 'blog' | 'news' | 'page' | 'inquiry' | 'booking';
  title: string;
  subtitle: string;
  route: string;
}

export function createAdminSearchRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', async (req, res, next) => {
    try {
      const q = String(req.query.q || '').trim();
      if (q.length < 2) {
        sendSuccess(res, [] as SearchResultItem[]);
        return;
      }

      const auth = req.auth!.user;
      const isSuper = auth.roles.includes('super_admin');
      const can = (perm: string) => isSuper || auth.permissions.has(perm);

      const results: SearchResultItem[] = [];
      const tasks: Array<Promise<void>> = [];

      if (can('packages:read')) {
        tasks.push(
          prisma.trekkingPackage
            .findMany({
              where: {
                deletedAt: null,
                OR: [
                  { title: { contains: q, mode: 'insensitive' } },
                  { slug: { contains: q, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: { id: true, title: true, durationDays: true, status: true },
            })
            .then((rows) => {
              for (const r of rows) {
                results.push({
                  id: r.id,
                  type: 'trek',
                  title: r.title,
                  subtitle: `${r.durationDays} days · ${r.status.toLowerCase()}`,
                  route: `/packages?q=${encodeURIComponent(r.title)}`,
                });
              }
            })
        );
      }

      if (can('tours:read')) {
        tasks.push(
          prisma.tourPackage
            .findMany({
              where: {
                deletedAt: null,
                OR: [
                  { title: { contains: q, mode: 'insensitive' } },
                  { slug: { contains: q, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: { id: true, title: true, durationDays: true, status: true },
            })
            .then((rows) => {
              for (const r of rows) {
                results.push({
                  id: r.id,
                  type: 'tour',
                  title: r.title,
                  subtitle: `${r.durationDays} days · ${r.status.toLowerCase()}`,
                  route: `/tours?q=${encodeURIComponent(r.title)}`,
                });
              }
            })
        );
      }

      if (can('blogs:read')) {
        tasks.push(
          prisma.blogPost
            .findMany({
              where: {
                deletedAt: null,
                OR: [
                  { title: { contains: q, mode: 'insensitive' } },
                  { slug: { contains: q, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: { id: true, title: true, status: true, contentJson: true },
            })
            .then((rows) => {
              for (const r of rows) {
                const isNews = Boolean(
                  r.contentJson &&
                    typeof r.contentJson === 'object' &&
                    !Array.isArray(r.contentJson) &&
                    (r.contentJson as Record<string, unknown>).postType === 'news'
                );
                results.push({
                  id: r.id,
                  type: isNews ? 'news' : 'blog',
                  title: r.title,
                  subtitle: `${isNews ? 'News dispatch' : 'Blog article'} · ${r.status.toLowerCase()}`,
                  route: isNews ? '/news' : '/blogs',
                });
              }
            })
        );
      }

      if (can('pages:read')) {
        tasks.push(
          prisma.page
            .findMany({
              where: {
                deletedAt: null,
                OR: [
                  { title: { contains: q, mode: 'insensitive' } },
                  { slug: { contains: q, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: { id: true, title: true, slug: true, templateKey: true, status: true },
            })
            .then((rows) => {
              for (const r of rows) {
                const isGuide = r.templateKey === 'guide_profile' || r.slug.startsWith('team/');
                results.push({
                  id: r.id,
                  type: 'page',
                  title: r.title,
                  subtitle: `${isGuide ? 'Leader / Guide · ' : ''}/${r.slug === 'home' ? '' : r.slug} · ${r.status.toLowerCase()}`,
                  route: isGuide
                    ? `/guides?open=${encodeURIComponent(r.slug)}`
                    : `/pages?q=${encodeURIComponent(r.title)}`,
                });
              }
            })
        );
      }

      if (can('inquiries:read')) {
        tasks.push(
          prisma.inquiry
            .findMany({
              where: {
                deletedAt: null,
                OR: [
                  { customerName: { contains: q, mode: 'insensitive' } },
                  { email: { contains: q, mode: 'insensitive' } },
                  { referenceCode: { contains: q, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: { id: true, customerName: true, referenceCode: true, status: true },
            })
            .then((rows) => {
              for (const r of rows) {
                results.push({
                  id: r.id,
                  type: 'inquiry',
                  title: `${r.customerName} (${r.referenceCode})`,
                  subtitle: `Inquiry · ${r.status.toLowerCase().replace(/_/g, ' ')}`,
                  route: `/inquiries?q=${encodeURIComponent(r.referenceCode)}`,
                });
              }
            })
        );
      }

      if (can('bookings:read')) {
        tasks.push(
          prisma.bookingRequest
            .findMany({
              where: {
                deletedAt: null,
                OR: [
                  { customerName: { contains: q, mode: 'insensitive' } },
                  { email: { contains: q, mode: 'insensitive' } },
                  { referenceCode: { contains: q, mode: 'insensitive' } },
                ],
              },
              take: 5,
              select: { id: true, customerName: true, referenceCode: true, status: true },
            })
            .then((rows) => {
              for (const r of rows) {
                results.push({
                  id: r.id,
                  type: 'booking',
                  title: `${r.customerName} (${r.referenceCode})`,
                  subtitle: `Booking · ${r.status.toLowerCase()}`,
                  route: `/bookings`,
                });
              }
            })
        );
      }

      await Promise.all(tasks);
      sendSuccess(res, results.slice(0, 15));
    } catch (err) {
      next(err);
    }
  });

  return router;
}

// Keep unused enum import check clean if referenced later
export const SUPPORTED_SEO_PICKER_TYPES = Object.values(SeoEntityType);
