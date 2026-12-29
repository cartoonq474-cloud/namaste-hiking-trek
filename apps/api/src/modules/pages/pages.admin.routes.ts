import fs from 'node:fs';
import path from 'node:path';
import { PublicationStatus, SeoEntityType } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ConflictError, ForbiddenError, NotFoundError } from '../../utils/httpError';
import { sendCreated, sendSuccess } from '../../utils/response';
import { toSlug } from '../../utils/slug';
import {
  removeCmsGeneratedHtmlIfExists,
  resolveRepoRoot,
  syncEntityHtmlIfSafe,
} from '../html-renderer/html-renderer.service';
import {
  createPageSchema,
  pageIdParamSchema,
  replacePageSectionsSchema,
  syncGuideToTeamSchema,
  updatePageMetaSchema,
  updatePageStatusSchema,
} from './pages.validator';

type TeamGroupKey = 'leadership' | 'guides' | 'support';

function normalizeTeamProfileHref(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/^(\.\.\/)+/, '')
    .replace(/^\/+/, '')
    .replace(/\.html$/i, '')
    .toLowerCase();
}

function getTeamGroupForSection(section: { sectionKey: string; contentJson: unknown }): TeamGroupKey | null {
  const c = (section.contentJson && typeof section.contentJson === 'object'
    ? section.contentJson
    : {}) as Record<string, any>;
  const style = String(c.layoutStyle || '');
  if (style === 'team_leadership_grid' || section.sectionKey === 'leadership-section') return 'leadership';
  if (style === 'team_guides_grid' || section.sectionKey === 'guides-section') return 'guides';
  if (style === 'team_support_operations' || section.sectionKey === 'support-section') return 'support';
  return null;
}

function buildTeamPresenceMap(
  teamSections: Array<{ sectionKey: string; contentJson: unknown }>
): Map<string, { section: TeamGroupKey; badgeLabel: string | null }> {
  const map = new Map<string, { section: TeamGroupKey; badgeLabel: string | null }>();
  for (const sec of teamSections) {
    const grp = getTeamGroupForSection(sec);
    if (!grp) continue;
    const c = (sec.contentJson && typeof sec.contentJson === 'object'
      ? sec.contentJson
      : {}) as Record<string, any>;
    const list = grp === 'support'
      ? (Array.isArray(c.specialists) ? c.specialists : Array.isArray(c.members) ? c.members : [])
      : (Array.isArray(c.members) ? c.members : []);
    for (const item of list) {
      const href = normalizeTeamProfileHref(item?.profileUrl);
      if (href) {
        map.set(href, {
          section: grp,
          badgeLabel: typeof item?.badgeLabel === 'string' && item.badgeLabel.trim() ? item.badgeLabel.trim() : null,
        });
      }
    }
  }
  return map;
}

function getPageStaticFileMeta(repoRoot: string | null, slug: string): {
  staticFilePath: string;
  hasStaticFile: boolean;
} {
  const staticFilePath = slug === 'home' || slug === 'index' ? 'index.html' : `${slug}.html`;
  if (!repoRoot) return { staticFilePath, hasStaticFile: false };
  return {
    staticFilePath,
    hasStaticFile: fs.existsSync(path.join(repoRoot, staticFilePath)),
  };
}

export function createAdminPagesRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('pages:read'), async (req, res, next) => {
    try {
      const templateFilter =
        typeof req.query.templateKey === 'string' && req.query.templateKey.trim()
          ? req.query.templateKey.trim()
          : null;

      const pages = await prisma.page.findMany({
        where: {
          deletedAt: null,
          ...(templateFilter ? { templateKey: templateFilter } : {}),
        },
        orderBy: { slug: 'asc' },
        include: {
          _count: { select: { sections: true } },
          sections: {
            select: { sectionKey: true, blockType: true, isVisible: true, contentJson: true },
            orderBy: { sortOrder: 'asc' },
          },
          updatedBy: { select: { id: true, fullName: true } },
        },
      });

      const seoByPageId = new Map<
        string,
        { metaTitle: string | null; metaDescription: string | null; canonicalUrl: string | null }
      >();
      if (pages.length > 0 && typeof prisma.seoMetadata?.findMany === 'function') {
        const seoRows = await prisma.seoMetadata.findMany({
          where: {
            entityType: SeoEntityType.PAGE,
            entityId: { in: pages.map((p) => p.id) },
          },
          select: {
            entityId: true,
            metaTitle: true,
            metaDescription: true,
            canonicalUrl: true,
          },
        });
        for (const s of seoRows) {
          seoByPageId.set(s.entityId, {
            metaTitle: s.metaTitle,
            metaDescription: s.metaDescription,
            canonicalUrl: s.canonicalUrl,
          });
        }
      }

      const teamPageRow = pages.find((p) => p.slug === 'team') || null;
      const teamPresenceMap = teamPageRow && Array.isArray(teamPageRow.sections)
        ? buildTeamPresenceMap(teamPageRow.sections)
        : new Map<string, { section: TeamGroupKey; badgeLabel: string | null }>();

      const repoRoot = resolveRepoRoot();
      const enriched = pages.map((p) => {
        const seo = seoByPageId.get(p.id) || null;
        const visibleSectionCount = Array.isArray(p.sections)
          ? p.sections.filter((s) => s.isVisible !== false).length
          : p._count?.sections ?? 0;
        const blockTypes = Array.isArray(p.sections)
          ? Array.from(new Set(p.sections.map((s) => s.blockType)))
          : [];
        const { staticFilePath, hasStaticFile } = getPageStaticFileMeta(repoRoot, p.slug);

        const isGuideProfile = p.templateKey === 'guide_profile' || p.slug.startsWith('team/');
        let profileSummary: {
          name: string;
          role: string;
          photoUrl: string;
          badgeLabel: string;
          teamGroup: 'leadership' | 'guides' | 'support';
          homeDistrict: string;
          experience: string;
          languages: string;
          treksCount: number;
          reviewsCount: number;
        } | null = null;

        if (isGuideProfile && Array.isArray(p.sections)) {
          const heroSec = p.sections.find((s) => {
            const c = s.contentJson as Record<string, any> | null;
            return c?.layoutStyle === 'guide_profile_hero' || c?.heroStyle === 'guide_profile_hero' || s.sectionKey === 'hero';
          });
          const bioSec = p.sections.find((s) => {
            const c = s.contentJson as Record<string, any> | null;
            return c?.layoutStyle === 'guide_profile_bio_details' || s.sectionKey === 'bio-details';
          });
          const treksSec = p.sections.find((s) => {
            const c = s.contentJson as Record<string, any> | null;
            return c?.layoutStyle === 'guide_profile_treks' || s.sectionKey === 'featured-treks';
          });
          const reviewsSec = p.sections.find((s) => {
            const c = s.contentJson as Record<string, any> | null;
            return c?.layoutStyle === 'guide_profile_reviews' || s.sectionKey === 'traveler-reviews';
          });

          const heroData = (heroSec?.contentJson && typeof heroSec.contentJson === 'object'
            ? heroSec.contentJson
            : {}) as Record<string, any>;
          const bioData = (bioSec?.contentJson && typeof bioSec.contentJson === 'object'
            ? bioSec.contentJson
            : {}) as Record<string, any>;
          const treksData = (treksSec?.contentJson && typeof treksSec.contentJson === 'object'
            ? treksSec.contentJson
            : {}) as Record<string, any>;
          const reviewsData = (reviewsSec?.contentJson && typeof reviewsSec.contentJson === 'object'
            ? reviewsSec.contentJson
            : {}) as Record<string, any>;

          const rawGroup = String(heroData.teamGroup || '').toLowerCase();
          const teamGroup: 'leadership' | 'guides' | 'support' =
            rawGroup === 'leadership' || rawGroup === 'support' ? rawGroup : 'guides';
          const sidebar = (bioData.sidebar && typeof bioData.sidebar === 'object' ? bioData.sidebar : {}) as Record<string, any>;
          const fastFacts = Array.isArray(heroData.fastFacts) ? heroData.fastFacts : [];
          const expFact = fastFacts.find((f: any) => /exp/i.test(String(f?.label || '')));

          profileSummary = {
            name: String(heroData.name || p.title || '').trim(),
            role: String(heroData.role || sidebar.role || '').trim(),
            photoUrl: String(heroData.photoUrl || heroData.imageUrl || '').trim(),
            badgeLabel: String(heroData.badgeLabel || 'Govt. Licensed Guide').trim(),
            teamGroup,
            homeDistrict: String(sidebar.homeDistrict || '').trim(),
            experience: String(expFact?.value || sidebar.longevity || '').trim(),
            languages: String(sidebar.languages || '').trim(),
            treksCount: Array.isArray(treksData.treks)
              ? treksData.treks.length
              : Array.isArray(treksData.items)
                ? treksData.items.length
                : 0,
            reviewsCount: Array.isArray(reviewsData.reviews)
              ? reviewsData.reviews.length
              : Array.isArray(reviewsData.items)
                ? reviewsData.items.length
                : 0,
          };
        }

        const teamMatch = isGuideProfile
          ? teamPresenceMap.get(normalizeTeamProfileHref(p.slug)) || null
          : null;

        return {
          id: p.id,
          title: p.title,
          slug: p.slug,
          templateKey: p.templateKey,
          status: p.status,
          publishedAt: p.publishedAt,
          updatedAt: p.updatedAt,
          updatedBy: p.updatedBy || null,
          _count: p._count,
          visibleSectionCount,
          blockTypes,
          seoSummary: {
            hasMetaTitle: Boolean(seo?.metaTitle?.trim()),
            hasMetaDescription: Boolean(seo?.metaDescription?.trim()),
            metaTitle: seo?.metaTitle || null,
          },
          staticFilePath,
          hasStaticFile,
          ...(profileSummary ? { profileSummary } : {}),
          ...(isGuideProfile
            ? {
                onTeamPage: {
                  listed: Boolean(teamMatch),
                  section: teamMatch?.section ?? null,
                  badgeLabel: teamMatch?.badgeLabel ?? null,
                },
              }
            : {}),
        };
      });

      sendSuccess(res, enriched);
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', requirePermission('pages:read'), validate({ params: pageIdParamSchema }), async (req, res, next) => {
    try {
      const page = await prisma.page.findFirst({
        where: { id: String(req.params.id), deletedAt: null },
        include: { sections: { orderBy: { sortOrder: 'asc' } } },
      });
      if (!page) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

      const seo =
        typeof prisma.seoMetadata?.findUnique === 'function'
          ? await prisma.seoMetadata.findUnique({
              where: { entityType_entityId: { entityType: SeoEntityType.PAGE, entityId: page.id } },
              include: { ogImage: { select: { id: true, secureUrl: true, title: true, altText: true } } },
            })
          : null;

      const { staticFilePath, hasStaticFile } = getPageStaticFileMeta(resolveRepoRoot(), page.slug);
      sendSuccess(res, { ...page, seo, staticFilePath, hasStaticFile });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requirePermission('pages:update'), validate({ body: createPageSchema }), async (req, res, next) => {
    try {
      const slug = req.body.slug || toSlug(req.body.title);
      const exists = await prisma.page.findUnique({ where: { slug } });
      if (exists) throw new ConflictError(`Page slug '${slug}' already exists`, 'SLUG_EXISTS');

      if (
        req.body.status === PublicationStatus.PUBLISHED &&
        !req.auth!.user.roles.includes('super_admin') &&
        !req.auth!.user.permissions.has('pages:publish')
      ) {
        throw new ForbiddenError('Publishing pages requires pages:publish permission', 'INSUFFICIENT_PERMISSIONS');
      }

      const created = await prisma.$transaction(async (tx) => {
        const page = await tx.page.create({
          data: {
            title: req.body.title,
            slug,
            templateKey: req.body.templateKey,
            status: req.body.status,
            publishedAt: req.body.status === PublicationStatus.PUBLISHED ? new Date() : null,
            updatedById: req.auth!.user.id,
          },
        });
        if (req.body.sections?.length) {
          await tx.pageSection.createMany({
            data: req.body.sections.map((s: any, idx: number) => ({
              pageId: page.id,
              sectionKey: s.sectionKey,
              blockType: s.blockType,
              heading: s.heading ?? null,
              subheading: s.subheading ?? null,
              contentJson: s.contentJson,
              sortOrder: s.sortOrder ?? idx,
              isVisible: s.isVisible ?? true,
            })),
          });
        }
        if (req.body.seo && typeof tx.seoMetadata?.upsert === 'function') {
          await tx.seoMetadata.upsert({
            where: { entityType_entityId: { entityType: SeoEntityType.PAGE, entityId: page.id } },
            create: {
              entityType: SeoEntityType.PAGE,
              entityId: page.id,
              metaTitle: req.body.seo.metaTitle ?? null,
              metaDescription: req.body.seo.metaDescription ?? null,
              canonicalUrl: req.body.seo.canonicalUrl ?? null,
              robotsDirective: req.body.seo.robotsDirective ?? 'index,follow',
              ogTitle: req.body.seo.ogTitle ?? null,
              ogDescription: req.body.seo.ogDescription ?? null,
              ogImageId: req.body.seo.ogImageId ?? null,
              ogType: req.body.seo.ogType ?? 'website',
              includeInSitemap: req.body.seo.includeInSitemap ?? true,
              sitemapPriority: req.body.seo.sitemapPriority ?? 0.7,
            },
            update: {
              metaTitle: req.body.seo.metaTitle ?? null,
              metaDescription: req.body.seo.metaDescription ?? null,
              canonicalUrl: req.body.seo.canonicalUrl ?? null,
              robotsDirective: req.body.seo.robotsDirective ?? 'index,follow',
              ogTitle: req.body.seo.ogTitle ?? null,
              ogDescription: req.body.seo.ogDescription ?? null,
              ogImageId: req.body.seo.ogImageId ?? null,
              ogType: req.body.seo.ogType ?? 'website',
              includeInSitemap: req.body.seo.includeInSitemap ?? true,
              sitemapPriority: req.body.seo.sitemapPriority ?? 0.7,
            },
          });
        }
        return page;
      });

      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'pages.create',
        entityType: 'page',
        entityId: created.id,
        summary: `Created static page "${created.title}" (/${created.slug})`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });

      const actor = {
        actorId: req.auth!.user.id,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      };
      const frontendSync = await syncEntityHtmlIfSafe('page', created.id, created.slug, created.status, actor);
      sendCreated(res, { ...created, frontendSync });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/:id/sections',
    requirePermission('pages:update'),
    validate({ params: pageIdParamSchema, body: replacePageSectionsSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const page = await prisma.page.findFirst({ where: { id: pageId, deletedAt: null } });
        if (!page) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

        const sections = await prisma.$transaction(async (tx) => {
          await tx.pageSection.deleteMany({ where: { pageId } });
          if (req.body.sections.length > 0) {
            await tx.pageSection.createMany({
              data: req.body.sections.map((s: any, idx: number) => ({
                pageId,
                sectionKey: s.sectionKey,
                blockType: s.blockType,
                heading: s.heading ?? null,
                subheading: s.subheading ?? null,
                contentJson: s.contentJson,
                sortOrder: s.sortOrder ?? idx,
                isVisible: s.isVisible ?? true,
              })),
            });
          }
          await tx.page.update({
            where: { id: pageId },
            data: { updatedById: req.auth!.user.id },
          });
          return tx.pageSection.findMany({ where: { pageId }, orderBy: { sortOrder: 'asc' } });
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'pages.update_sections',
          entityType: 'page',
          entityId: pageId,
          summary: `Updated ${sections.length} structured sections on page "${page.title}"`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        const skipSync = req.query.skipSync === 'true';
        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        const frontendSync = skipSync
          ? undefined
          : await syncEntityHtmlIfSafe('page', page.id, page.slug, page.status, actor);
        res.status(200).json({
          success: true,
          data: sections,
          ...(frontendSync ? { frontendSync } : {}),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id',
    requirePermission('pages:update'),
    validate({ params: pageIdParamSchema, body: updatePageMetaSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const existing = await prisma.page.findFirst({ where: { id: pageId, deletedAt: null } });
        if (!existing) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

        if (req.body.slug && req.body.slug !== existing.slug) {
          const conflict = await prisma.page.findUnique({ where: { slug: req.body.slug } });
          if (conflict) throw new ConflictError(`Page slug '${req.body.slug}' already exists`, 'SLUG_EXISTS');
        }

        if (
          req.body.status !== undefined &&
          req.body.status !== existing.status &&
          !req.auth!.user.roles.includes('super_admin') &&
          !req.auth!.user.permissions.has('pages:publish')
        ) {
          throw new ForbiddenError('Changing page publish status requires pages:publish permission', 'INSUFFICIENT_PERMISSIONS');
        }

        const updated = await prisma.page.update({
          where: { id: pageId },
          data: {
            ...(req.body.title !== undefined ? { title: req.body.title } : {}),
            ...(req.body.slug !== undefined ? { slug: req.body.slug } : {}),
            ...(req.body.templateKey !== undefined ? { templateKey: req.body.templateKey } : {}),
            ...(req.body.status !== undefined
              ? {
                  status: req.body.status,
                  publishedAt:
                    req.body.status === PublicationStatus.PUBLISHED
                      ? existing.publishedAt ?? new Date()
                      : existing.publishedAt,
                }
              : {}),
            updatedById: req.auth!.user.id,
          },
        });

        if (req.body.seo !== undefined && typeof prisma.seoMetadata?.upsert === 'function') {
          const seo = req.body.seo;
          await prisma.seoMetadata.upsert({
            where: { entityType_entityId: { entityType: SeoEntityType.PAGE, entityId: pageId } },
            create: {
              entityType: SeoEntityType.PAGE,
              entityId: pageId,
              metaTitle: seo.metaTitle ?? null,
              metaDescription: seo.metaDescription ?? null,
              canonicalUrl: seo.canonicalUrl ?? null,
              robotsDirective: seo.robotsDirective ?? 'index,follow',
              ogTitle: seo.ogTitle ?? null,
              ogDescription: seo.ogDescription ?? null,
              ogImageId: seo.ogImageId ?? null,
              ogType: seo.ogType ?? 'website',
              includeInSitemap: seo.includeInSitemap ?? true,
              sitemapPriority: seo.sitemapPriority ?? 0.7,
            },
            update: {
              ...(seo.metaTitle !== undefined ? { metaTitle: seo.metaTitle } : {}),
              ...(seo.metaDescription !== undefined ? { metaDescription: seo.metaDescription } : {}),
              ...(seo.canonicalUrl !== undefined ? { canonicalUrl: seo.canonicalUrl } : {}),
              ...(seo.robotsDirective !== undefined ? { robotsDirective: seo.robotsDirective } : {}),
              ...(seo.ogTitle !== undefined ? { ogTitle: seo.ogTitle } : {}),
              ...(seo.ogDescription !== undefined ? { ogDescription: seo.ogDescription } : {}),
              ...(seo.ogImageId !== undefined ? { ogImageId: seo.ogImageId } : {}),
              ...(seo.ogType !== undefined ? { ogType: seo.ogType } : {}),
              ...(seo.includeInSitemap !== undefined ? { includeInSitemap: seo.includeInSitemap } : {}),
              ...(seo.sitemapPriority !== undefined ? { sitemapPriority: seo.sitemapPriority } : {}),
            },
          });
        }

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'pages.update',
          entityType: 'page',
          entityId: pageId,
          summary: `Updated metadata for static page "${updated.title}"`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        if (existing.slug !== updated.slug) {
          await removeCmsGeneratedHtmlIfExists('page', existing.slug);
        }
        const frontendSync = await syncEntityHtmlIfSafe('page', updated.id, updated.slug, updated.status, actor);
        sendSuccess(res, { ...updated, frontendSync });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:id/status',
    requirePermission('pages:publish'),
    validate({ params: pageIdParamSchema, body: updatePageStatusSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const existing = await prisma.page.findFirst({ where: { id: pageId, deletedAt: null } });
        if (!existing) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

        const updated = await prisma.page.update({
          where: { id: pageId },
          data: {
            status: req.body.status,
            publishedAt:
              req.body.status === PublicationStatus.PUBLISHED ? existing.publishedAt ?? new Date() : existing.publishedAt,
            updatedById: req.auth!.user.id,
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'pages.status',
          entityType: 'page',
          entityId: pageId,
          summary: `Changed status of page "${updated.title}" to ${updated.status}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        const frontendSync = await syncEntityHtmlIfSafe('page', updated.id, updated.slug, updated.status, actor);
        sendSuccess(res, { ...updated, frontendSync });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:id/sync-to-team',
    requirePermission('pages:update'),
    validate({ params: pageIdParamSchema, body: syncGuideToTeamSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const guidePage = await prisma.page.findFirst({
          where: { id: pageId, deletedAt: null },
          include: { sections: { orderBy: { sortOrder: 'asc' } } },
        });
        if (!guidePage) throw new NotFoundError('Guide profile page not found', 'PAGE_NOT_FOUND');

        const teamPage = await prisma.page.findFirst({
          where: { slug: 'team', deletedAt: null },
          include: { sections: { orderBy: { sortOrder: 'asc' } } },
        });
        if (!teamPage) {
          throw new NotFoundError('Main /team page not found in CMS. Import pages first.', 'TEAM_PAGE_NOT_FOUND');
        }

        const normSlug = normalizeTeamProfileHref(guidePage.slug);
        const action: 'add' | 'remove' = req.body.action || 'add';

        // Extract profile card fields from the guide profile's hero & bio-details sections
        const heroSec = guidePage.sections.find((s) => {
          const c = s.contentJson as Record<string, any> | null;
          return c?.layoutStyle === 'guide_profile_hero' || c?.heroStyle === 'guide_profile_hero' || s.sectionKey === 'hero';
        });
        const bioSec = guidePage.sections.find((s) => {
          const c = s.contentJson as Record<string, any> | null;
          return c?.layoutStyle === 'guide_profile_bio_details' || s.sectionKey === 'bio-details';
        });
        const heroData = (heroSec?.contentJson && typeof heroSec.contentJson === 'object'
          ? heroSec.contentJson
          : {}) as Record<string, any>;
        const bioData = (bioSec?.contentJson && typeof bioSec.contentJson === 'object'
          ? bioSec.contentJson
          : {}) as Record<string, any>;
        const sidebar = (bioData.sidebar && typeof bioData.sidebar === 'object'
          ? bioData.sidebar
          : {}) as Record<string, any>;

        const rawHeroGroup = String(heroData.teamGroup || '').toLowerCase();
        const inferredGroup: TeamGroupKey =
          rawHeroGroup === 'leadership' || rawHeroGroup === 'support' ? rawHeroGroup : 'guides';
        const targetGroup: TeamGroupKey = req.body.targetGroup || inferredGroup;

        const name = String(heroData.name || guidePage.title || '').trim();
        const firstName = name.split(/\s+/)[0] || 'Guide';
        const role = String(heroData.role || sidebar.role || 'Mountain Guide').trim();
        const photoUrl = String(heroData.photoUrl || heroData.imageUrl || 'images/team/lal-gurung.avif').trim();
        const photoPosition = String(heroData.photoPosition || 'center 20%').trim();
        const homeDistrict = String(sidebar.homeDistrict || '').trim();
        const districtShort = homeDistrict.split(',')[0]?.trim();
        const badgeLabel =
          String(req.body.badgeLabel || '').trim() ||
          (districtShort && districtShort.toLowerCase() !== 'nepal' ? `${districtShort} Native` : String(heroData.badgeLabel || 'Licensed Guide'));
        const fastFacts = Array.isArray(heroData.fastFacts) ? heroData.fastFacts : [];
        const expFact = fastFacts.find((f: any) => /exp/i.test(String(f?.label || '')));
        const experienceVal = String(expFact?.value || sidebar.longevity || 'Experienced Guide').trim();
        const qualifications = String(sidebar.qualifications || 'NATHM Licensed, Wilderness First Aid').trim();
        const languages = String(sidebar.languages || 'English, Nepali').trim();
        const quote = String(heroData.quote || '').trim();
        const firstPara = Array.isArray(bioData.paragraphs) && bioData.paragraphs[0]
          ? String(bioData.paragraphs[0]).trim()
          : quote || `${experienceVal} experience leading treks across Nepal.`;
        const summaryLine = String(heroData.summaryLine || [homeDistrict, languages].filter(Boolean).join(' · ')).trim();

        const leadershipOrGuideCard = {
          name,
          role,
          photoUrl,
          photoPosition,
          badgeLabel,
          badgeIcon: 'map_pin',
          details: [
            { icon: 'mountain', label: 'Experience', value: experienceVal },
            { icon: 'shield_check', label: 'Certifications', value: qualifications },
            { icon: 'compass', label: 'Specialties', value: role },
            { icon: 'globe', label: 'Languages', value: languages },
          ],
          quote,
          profileLabel: 'View Profile →',
          profileUrl: normSlug,
          bookLabel: `Book ${firstName} →`,
          bookOpensInquiry: true,
          bookUrl: '/custom-plan',
          experience: experienceVal,
          bio: quote,
        };

        const supportSpecialistCard = {
          name,
          role,
          photoUrl,
          bio: firstPara.length > 220 ? `${firstPara.slice(0, 217).trim()}...` : firstPara,
          statsLine: summaryLine,
          profileLabel: 'View Full Profile →',
          profileUrl: normSlug,
        };

        const updates: Array<{ id: string; contentJson: Record<string, any> }> = [];
        let matchedTargetSection = false;

        for (const sec of teamPage.sections) {
          const grp = getTeamGroupForSection(sec);
          if (!grp) continue;
          const content = (sec.contentJson && typeof sec.contentJson === 'object'
            ? { ...(sec.contentJson as Record<string, any>) }
            : {}) as Record<string, any>;

          if (grp === 'support') {
            const currentSpecs = Array.isArray(content.specialists) ? [...content.specialists] : [];
            const existingIdx = currentSpecs.findIndex(
              (item: any) => normalizeTeamProfileHref(item?.profileUrl) === normSlug
            );

            if (action === 'add' && grp === targetGroup) {
              matchedTargetSection = true;
              if (existingIdx >= 0) {
                currentSpecs[existingIdx] = { ...currentSpecs[existingIdx], ...supportSpecialistCard };
              } else {
                currentSpecs.push(supportSpecialistCard);
              }
              content.specialists = currentSpecs;
              content.members = currentSpecs.map((s: any) => ({
                name: s.name,
                role: s.role,
                experience: s.statsLine || '',
                bio: s.bio || '',
                photoUrl: s.photoUrl || '',
                profileUrl: s.profileUrl || '',
              }));
              updates.push({ id: sec.id, contentJson: content });
            } else if (existingIdx >= 0) {
              const filtered = currentSpecs.filter(
                (item: any) => normalizeTeamProfileHref(item?.profileUrl) !== normSlug
              );
              content.specialists = filtered;
              content.members = filtered.map((s: any) => ({
                name: s.name,
                role: s.role,
                experience: s.statsLine || '',
                bio: s.bio || '',
                photoUrl: s.photoUrl || '',
                profileUrl: s.profileUrl || '',
              }));
              updates.push({ id: sec.id, contentJson: content });
            }
          } else {
            const currentMembers = Array.isArray(content.members) ? [...content.members] : [];
            const existingIdx = currentMembers.findIndex(
              (item: any) => normalizeTeamProfileHref(item?.profileUrl) === normSlug
            );

            if (action === 'add' && grp === targetGroup) {
              matchedTargetSection = true;
              if (existingIdx >= 0) {
                currentMembers[existingIdx] = { ...currentMembers[existingIdx], ...leadershipOrGuideCard };
              } else {
                currentMembers.push(leadershipOrGuideCard);
              }
              content.members = currentMembers;
              updates.push({ id: sec.id, contentJson: content });
            } else if (existingIdx >= 0) {
              content.members = currentMembers.filter(
                (item: any) => normalizeTeamProfileHref(item?.profileUrl) !== normSlug
              );
              updates.push({ id: sec.id, contentJson: content });
            }
          }
        }

        if (action === 'add' && !matchedTargetSection) {
          throw new NotFoundError(
            `Target section for '${targetGroup}' not found on /team page`,
            'TEAM_SECTION_NOT_FOUND'
          );
        }

        await prisma.$transaction(async (tx) => {
          for (const u of updates) {
            await tx.pageSection.update({
              where: { id: u.id },
              data: { contentJson: u.contentJson },
            });
          }
          await tx.page.update({
            where: { id: teamPage.id },
            data: { updatedById: req.auth!.user.id },
          });
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: action === 'add' ? 'pages.sync_team_card_add' : 'pages.sync_team_card_remove',
          entityType: 'page',
          entityId: teamPage.id,
          summary:
            action === 'add'
              ? `Synced "${name}" card onto /team (${targetGroup} section)`
              : `Removed "${name}" card from /team page`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        const actor = {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        };
        const frontendSync = await syncEntityHtmlIfSafe('page', teamPage.id, teamPage.slug, teamPage.status, actor);

        sendSuccess(res, {
          listed: action === 'add',
          section: action === 'add' ? targetGroup : null,
          badgeLabel: action === 'add' ? badgeLabel : null,
          frontendSync,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/:id',
    requirePermission('pages:publish'),
    validate({ params: pageIdParamSchema }),
    async (req, res, next) => {
      try {
        const pageId = String(req.params.id);
        const existing = await prisma.page.findFirst({ where: { id: pageId, deletedAt: null } });
        if (!existing) throw new NotFoundError('Page not found', 'PAGE_NOT_FOUND');

        await prisma.page.update({
          where: { id: pageId },
          data: {
            deletedAt: new Date(),
            status: PublicationStatus.ARCHIVED,
            updatedById: req.auth!.user.id,
          },
        });

        const frontendSync = await removeCmsGeneratedHtmlIfExists('page', existing.slug);

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'pages.delete',
          entityType: 'page',
          entityId: pageId,
          summary: `Archived website page "${existing.title}" (/${existing.slug})`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, { id: pageId, deleted: true, frontendSync });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
