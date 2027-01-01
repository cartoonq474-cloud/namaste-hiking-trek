import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from '../config/env';
import { openApiSpec } from '../config/swagger';
import { generalApiLimiter } from '../middleware/rateLimit';
import { createActivityLogsRouter } from '../modules/activity-logs/activity-logs.routes';
import { createAuthRouter } from '../modules/auth/auth.routes';
import { createAdminBlogsRouter } from '../modules/blogs/blogs.admin.routes';
import { createPublicBlogsRouter } from '../modules/blogs/blogs.public.routes';
import { createAdminBookingsRouter } from '../modules/bookings/bookings.admin.routes';
import { createPublicBookingsRouter } from '../modules/bookings/bookings.public.routes';
import { createDashboardRouter } from '../modules/dashboard/dashboard.routes';
import { createAdminDeparturesRouter } from '../modules/departures/departures.admin.routes';
import { createPublicDeparturesRouter } from '../modules/departures/departures.public.routes';
import {
  createAdminDestinationsRouter,
  createAdminRegionsRouter,
} from '../modules/destinations/destinations.admin.routes';
import { createPublicDestinationsRouter } from '../modules/destinations/destinations.public.routes';
import { createAdminFaqsRouter, createAdminTestimonialsRouter } from '../modules/faqs-testimonials/faqs-testimonials.admin.routes';
import { createAdminRenderHtmlRouter } from '../modules/html-renderer/html-renderer.routes';
import {
  createPublicFaqsRouter,
  createPublicTestimonialsRouter,
} from '../modules/faqs-testimonials/faqs-testimonials.public.routes';
import { createAdminInquiriesRouter } from '../modules/inquiries/inquiries.admin.routes';
import { createPublicInquiriesRouter } from '../modules/inquiries/inquiries.public.routes';
import { createAdminMediaRouter } from '../modules/media/media.routes';
import { createAdminPackagesRouter } from '../modules/packages/packages.admin.routes';
import { createPublicTreksRouter } from '../modules/packages/packages.public.routes';
import { createAdminPagesRouter } from '../modules/pages/pages.admin.routes';
import { createPublicPagesRouter } from '../modules/pages/pages.public.routes';
import { createAdminRestoreRouter } from '../modules/restore/restore.routes';
import { createRolesRouter } from '../modules/roles/roles.routes';
import { createAdminSearchRouter } from '../modules/search/search.routes';
import {
  createAdminSeoRouter,
  createAdminSettingsRouter,
} from '../modules/seo-settings/seo-settings.admin.routes';
import { createPublicSiteConfigRouter } from '../modules/seo-settings/seo-settings.public.routes';
import { createAdminToursRouter } from '../modules/tours/tours.admin.routes';
import { createPublicToursRouter } from '../modules/tours/tours.public.routes';
import { createUsersRouter } from '../modules/users/users.routes';
import { sendSuccess } from '../utils/response';

export function createApiV1Router(): Router {
  const router = Router();

  router.use(generalApiLimiter);

  router.get('/', (_req, res) => {
    sendSuccess(res, {
      name: 'Namaste Hiking Trek API',
      version: env.APP_VERSION,
      prefix: '/api/v1',
      docs: env.ENABLE_API_DOCS ? '/api/v1/docs' : null,
    });
  });

  if (env.ENABLE_API_DOCS) {
    router.get('/openapi.json', (_req, res) => {
      res.json(openApiSpec);
    });
    router.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  }

  // Public Content Routes (published-only)
  const publicTreksRouter = createPublicTreksRouter();
  router.use('/treks', publicTreksRouter);
  router.use('/packages', publicTreksRouter);
  router.use('/tours', createPublicToursRouter());
  router.use('/departures', createPublicDeparturesRouter());
  router.use('/destinations', createPublicDestinationsRouter());
  router.use('/blogs', createPublicBlogsRouter({ defaultPostType: 'blog' }));
  router.use('/news', createPublicBlogsRouter({ defaultPostType: 'news' }));
  router.use('/pages', createPublicPagesRouter());
  router.use('/faqs', createPublicFaqsRouter());
  router.use('/testimonials', createPublicTestimonialsRouter());
  router.use('/site-config', createPublicSiteConfigRouter());
  router.use('/inquiries', createPublicInquiriesRouter());
  router.use('/booking-requests', createPublicBookingsRouter());

  // Protected Administrative Routes
  router.use('/admin/auth', createAuthRouter());
  router.use('/admin/dashboard', createDashboardRouter());
  router.use('/admin/restore', createAdminRestoreRouter());
  router.use('/admin/search', createAdminSearchRouter());
  router.use('/admin/packages', createAdminPackagesRouter());
  router.use('/admin/tours', createAdminToursRouter());
  router.use('/admin/destinations', createAdminDestinationsRouter());
  router.use('/admin/regions', createAdminRegionsRouter());
  router.use('/admin/blogs', createAdminBlogsRouter());
  router.use('/admin/pages', createAdminPagesRouter());
  router.use('/admin/render-html', createAdminRenderHtmlRouter());
  router.use('/admin/media', createAdminMediaRouter());
  router.use('/admin/inquiries', createAdminInquiriesRouter());
  router.use('/admin/bookings', createAdminBookingsRouter());
  router.use('/admin/departures', createAdminDeparturesRouter());
  router.use('/admin/faqs', createAdminFaqsRouter());
  router.use('/admin/testimonials', createAdminTestimonialsRouter());
  router.use('/admin/seo', createAdminSeoRouter());
  router.use('/admin/settings', createAdminSettingsRouter());
  router.use('/admin/activity-logs', createActivityLogsRouter());
  router.use('/admin/users', createUsersRouter());
  router.use('/admin/roles', createRolesRouter());

  return router;
}
