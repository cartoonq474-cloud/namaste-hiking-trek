import { Prisma, SeoEntityType } from '@prisma/client';
import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ConflictError, NotFoundError } from '../../utils/httpError';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  batchUpsertSettingsSchema,
  bulkRedirectSchema,
  createRedirectSchema,
  idParamSchema,
  seoEntityParamSchema,
  settingKeyParamSchema,
  updateRedirectSchema,
  upsertSeoSchema,
  upsertSettingSchema,
} from './seo-settings.validator';
import { KNOWN_SETTINGS_SCHEMA } from './settings-schema';

export type SeoIssueCode =
  | 'missing_seo'
  | 'missing_title'
  | 'title_too_short'
  | 'title_too_long'
  | 'missing_description'
  | 'desc_too_short'
  | 'desc_too_long'
  | 'hidden_from_google'
  | 'excluded_from_sitemap'
  | 'duplicate_title'
  | 'duplicate_description';

interface HydratedEntity {
  id: string;
  entityType: SeoEntityType;
  title: string;
  slug: string;
  publicPath: string;
  status: string;
  fallbackDescription: string | null;
  fallbackImageUrl: string | null;
  updatedAt: Date;
}

function isNewsBlogPost(contentJson: unknown): boolean {
  return Boolean(
    contentJson &&
      typeof contentJson === 'object' &&
      !Array.isArray(contentJson) &&
      (contentJson as Record<string, unknown>).postType === 'news'
  );
}

function buildPublicPath(entityType: SeoEntityType, slug: string, isNews = false): string {
  switch (entityType) {
    case SeoEntityType.TREKKING_PACKAGE:
      return `/treks/${slug}/`;
    case SeoEntityType.TOUR_PACKAGE:
      return `/tour/${slug}/`;
    case SeoEntityType.BLOG_POST:
      return isNews ? `/news/${slug}` : `/blog/${slug}`;
    case SeoEntityType.DESTINATION:
      return `/${slug}/`;
    case SeoEntityType.REGION:
      return `/${slug}`;
    case SeoEntityType.PAGE:
      return slug === 'home' || slug === 'index' ? '/' : `/${slug}`;
    default:
      return `/${slug}`;
  }
}

function normalizePathKey(p: string): string {
  const trimmed = p.trim();
  if (trimmed.length > 1 && trimmed.endsWith('/')) {
    return trimmed.slice(0, -1).toLowerCase();
  }
  return trimmed.toLowerCase();
}

function analyzeRedirectChains<
  T extends { id: string; sourcePath: string; destinationPath: string; isActive: boolean }
>(redirects: T[]) {
  const bySource = new Map<string, T>();
  for (const r of redirects) {
    if (r.isActive) {
      bySource.set(normalizePathKey(r.sourcePath), r);
    }
  }

  return redirects.map((r) => {
    let chainDepth = 0;
    let finalDestination: string | null = null;
    let hasLoop = false;

    if (r.isActive && r.destinationPath.startsWith('/')) {
      const visited = new Set<string>([normalizePathKey(r.sourcePath)]);
      let cursorDest = r.destinationPath;

      for (let step = 0; step < 8; step++) {
        const key = normalizePathKey(cursorDest);
        if (visited.has(key)) {
          hasLoop = true;
          break;
        }
        const next = bySource.get(key);
        if (!next) break;
        visited.add(key);
        chainDepth += 1;
        cursorDest = next.destinationPath;
        finalDestination = cursorDest;
        if (!cursorDest.startsWith('/')) break;
      }
    }

    return {
      ...r,
      chainDepth,
      finalDestination: chainDepth > 0 && !hasLoop ? finalDestination : null,
      hasLoop,
    };
  });
}

async function detectCircularRedirect(
  sourcePath: string,
  destinationPath: string,
  excludeId?: string
): Promise<boolean> {
  if (!destinationPath.startsWith('/')) return false;
  if (!prisma.redirect?.findMany) return false;
  const activeRedirects = await prisma.redirect.findMany({
    where: { isActive: true },
    select: { id: true, sourcePath: true, destinationPath: true },
  });

  const bySource = new Map<string, string>();
  for (const r of activeRedirects) {
    if (excludeId && r.id === excludeId) continue;
    bySource.set(normalizePathKey(r.sourcePath), r.destinationPath);
  }
  bySource.set(normalizePathKey(sourcePath), destinationPath);

  const startKey = normalizePathKey(sourcePath);
  const visited = new Set<string>([startKey]);
  let nextDest = destinationPath;

  for (let step = 0; step < 12; step++) {
    if (!nextDest.startsWith('/')) return false;
    const key = normalizePathKey(nextDest);
    if (key === startKey) return true;
    if (visited.has(key)) return false;
    visited.add(key);
    const hop = bySource.get(key);
    if (!hop) return false;
    nextDest = hop;
  }
  return false;
}

async function fetchAllActiveEntities(): Promise<HydratedEntity[]> {
  const entities: HydratedEntity[] = [];
  const tasks: Array<Promise<void>> = [];

  if (prisma.trekkingPackage?.findMany) {
    tasks.push(
      prisma.trekkingPackage
        .findMany({
          where: { deletedAt: null },
          orderBy: { title: 'asc' },
          select: {
            id: true,
            title: true,
            slug: true,
            shortDescription: true,
            status: true,
            updatedAt: true,
            featuredImage: { select: { secureUrl: true } },
          },
        })
        .then((rows) => {
          for (const row of rows) {
            entities.push({
              id: row.id,
              entityType: SeoEntityType.TREKKING_PACKAGE,
              title: row.title,
              slug: row.slug,
              publicPath: buildPublicPath(SeoEntityType.TREKKING_PACKAGE, row.slug),
              status: row.status,
              fallbackDescription: row.shortDescription || null,
              fallbackImageUrl: row.featuredImage?.secureUrl || null,
              updatedAt: row.updatedAt,
            });
          }
        })
    );
  }

  if (prisma.tourPackage?.findMany) {
    tasks.push(
      prisma.tourPackage
        .findMany({
          where: { deletedAt: null },
          orderBy: { title: 'asc' },
          select: {
            id: true,
            title: true,
            slug: true,
            shortDescription: true,
            status: true,
            updatedAt: true,
            featuredImage: { select: { secureUrl: true } },
          },
        })
        .then((rows) => {
          for (const row of rows) {
            entities.push({
              id: row.id,
              entityType: SeoEntityType.TOUR_PACKAGE,
              title: row.title,
              slug: row.slug,
              publicPath: buildPublicPath(SeoEntityType.TOUR_PACKAGE, row.slug),
              status: row.status,
              fallbackDescription: row.shortDescription || null,
              fallbackImageUrl: row.featuredImage?.secureUrl || null,
              updatedAt: row.updatedAt,
            });
          }
        })
    );
  }

  if (prisma.region?.findMany) {
    tasks.push(
      prisma.region
        .findMany({
          where: { deletedAt: null },
          orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
          select: {
            id: true,
            name: true,
            slug: true,
            shortDescription: true,
            status: true,
            updatedAt: true,
            featuredImage: { select: { secureUrl: true } },
          },
        })
        .then((rows) => {
          for (const row of rows) {
            entities.push({
              id: row.id,
              entityType: SeoEntityType.REGION,
              title: row.name,
              slug: row.slug,
              publicPath: buildPublicPath(SeoEntityType.REGION, row.slug),
              status: row.status,
              fallbackDescription: row.shortDescription || null,
              fallbackImageUrl: row.featuredImage?.secureUrl || null,
              updatedAt: row.updatedAt,
            });
          }
        })
    );
  }

  if (prisma.destination?.findMany) {
    tasks.push(
      prisma.destination
        .findMany({
          where: { deletedAt: null },
          orderBy: { name: 'asc' },
          select: {
            id: true,
            name: true,
            slug: true,
            shortDescription: true,
            status: true,
            updatedAt: true,
            featuredImage: { select: { secureUrl: true } },
          },
        })
        .then((rows) => {
          for (const row of rows) {
            entities.push({
              id: row.id,
              entityType: SeoEntityType.DESTINATION,
              title: row.name,
              slug: row.slug,
              publicPath: buildPublicPath(SeoEntityType.DESTINATION, row.slug),
              status: row.status,
              fallbackDescription: row.shortDescription || null,
              fallbackImageUrl: row.featuredImage?.secureUrl || null,
              updatedAt: row.updatedAt,
            });
          }
        })
    );
  }

  if (prisma.blogPost?.findMany) {
    tasks.push(
      prisma.blogPost
        .findMany({
          where: { deletedAt: null },
          orderBy: { title: 'asc' },
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            status: true,
            updatedAt: true,
            contentJson: true,
            featuredImage: { select: { secureUrl: true } },
          },
        })
        .then((rows) => {
          for (const row of rows) {
            entities.push({
              id: row.id,
              entityType: SeoEntityType.BLOG_POST,
              title: row.title,
              slug: row.slug,
              publicPath: buildPublicPath(
                SeoEntityType.BLOG_POST,
                row.slug,
                isNewsBlogPost(row.contentJson)
              ),
              status: row.status,
              fallbackDescription: row.excerpt || null,
              fallbackImageUrl: row.featuredImage?.secureUrl || null,
              updatedAt: row.updatedAt,
            });
          }
        })
    );
  }

  if (prisma.page?.findMany) {
    tasks.push(
      prisma.page
        .findMany({
          where: { deletedAt: null },
          orderBy: { title: 'asc' },
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            updatedAt: true,
          },
        })
        .then((rows) => {
          for (const row of rows) {
            entities.push({
              id: row.id,
              entityType: SeoEntityType.PAGE,
              title: row.title,
              slug: row.slug,
              publicPath: buildPublicPath(SeoEntityType.PAGE, row.slug),
              status: row.status,
              fallbackDescription: null,
              fallbackImageUrl: null,
              updatedAt: row.updatedAt,
            });
          }
        })
    );
  }

  await Promise.all(tasks);
  return entities;
}

export function createAdminSeoRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', requirePermission('seo:read'), async (_req, res, next) => {
    try {
      const records = await prisma.seoMetadata.findMany({
        orderBy: { updatedAt: 'desc' },
        include: {
          ogImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
        },
      });

      // Batch-hydrate human-readable titles & URLs (zero N+1 queries)
      const idsByType = new Map<SeoEntityType, string[]>();
      for (const r of records) {
        const list = idsByType.get(r.entityType) || [];
        list.push(r.entityId);
        idsByType.set(r.entityType, list);
      }

      const entityMap = new Map<
        string,
        {
          title: string;
          slug: string;
          publicPath: string;
          status?: string;
          fallbackDescription?: string | null;
          fallbackImageUrl?: string | null;
        }
      >();

      const hydrateTasks: Array<Promise<void>> = [];
      const trekIds = idsByType.get(SeoEntityType.TREKKING_PACKAGE);
      if (trekIds?.length && prisma.trekkingPackage?.findMany) {
        hydrateTasks.push(
          prisma.trekkingPackage
            .findMany({
              where: { id: { in: trekIds }, deletedAt: null },
              select: {
                id: true,
                title: true,
                slug: true,
                status: true,
                shortDescription: true,
                featuredImage: { select: { secureUrl: true } },
              },
            })
            .then((rows) => {
              for (const row of rows) {
                entityMap.set(`${SeoEntityType.TREKKING_PACKAGE}:${row.id}`, {
                  title: row.title,
                  slug: row.slug,
                  publicPath: buildPublicPath(SeoEntityType.TREKKING_PACKAGE, row.slug),
                  status: row.status,
                  fallbackDescription: row.shortDescription || null,
                  fallbackImageUrl: row.featuredImage?.secureUrl || null,
                });
              }
            })
        );
      }
      const tourIds = idsByType.get(SeoEntityType.TOUR_PACKAGE);
      if (tourIds?.length && prisma.tourPackage?.findMany) {
        hydrateTasks.push(
          prisma.tourPackage
            .findMany({
              where: { id: { in: tourIds }, deletedAt: null },
              select: {
                id: true,
                title: true,
                slug: true,
                status: true,
                shortDescription: true,
                featuredImage: { select: { secureUrl: true } },
              },
            })
            .then((rows) => {
              for (const row of rows) {
                entityMap.set(`${SeoEntityType.TOUR_PACKAGE}:${row.id}`, {
                  title: row.title,
                  slug: row.slug,
                  publicPath: buildPublicPath(SeoEntityType.TOUR_PACKAGE, row.slug),
                  status: row.status,
                  fallbackDescription: row.shortDescription || null,
                  fallbackImageUrl: row.featuredImage?.secureUrl || null,
                });
              }
            })
        );
      }
      const blogIds = idsByType.get(SeoEntityType.BLOG_POST);
      if (blogIds?.length && prisma.blogPost?.findMany) {
        hydrateTasks.push(
          prisma.blogPost
            .findMany({
              where: { id: { in: blogIds }, deletedAt: null },
              select: {
                id: true,
                title: true,
                slug: true,
                status: true,
                excerpt: true,
                contentJson: true,
                featuredImage: { select: { secureUrl: true } },
              },
            })
            .then((rows) => {
              for (const row of rows) {
                entityMap.set(`${SeoEntityType.BLOG_POST}:${row.id}`, {
                  title: row.title,
                  slug: row.slug,
                  publicPath: buildPublicPath(
                    SeoEntityType.BLOG_POST,
                    row.slug,
                    isNewsBlogPost(row.contentJson)
                  ),
                  status: row.status,
                  fallbackDescription: row.excerpt || null,
                  fallbackImageUrl: row.featuredImage?.secureUrl || null,
                });
              }
            })
        );
      }
      const destIds = idsByType.get(SeoEntityType.DESTINATION);
      if (destIds?.length && prisma.destination?.findMany) {
        hydrateTasks.push(
          prisma.destination
            .findMany({
              where: { id: { in: destIds }, deletedAt: null },
              select: {
                id: true,
                name: true,
                slug: true,
                status: true,
                shortDescription: true,
                featuredImage: { select: { secureUrl: true } },
              },
            })
            .then((rows) => {
              for (const row of rows) {
                entityMap.set(`${SeoEntityType.DESTINATION}:${row.id}`, {
                  title: row.name,
                  slug: row.slug,
                  publicPath: buildPublicPath(SeoEntityType.DESTINATION, row.slug),
                  status: row.status,
                  fallbackDescription: row.shortDescription || null,
                  fallbackImageUrl: row.featuredImage?.secureUrl || null,
                });
              }
            })
        );
      }
      const regionIds = idsByType.get(SeoEntityType.REGION);
      if (regionIds?.length && prisma.region?.findMany) {
        hydrateTasks.push(
          prisma.region
            .findMany({
              where: { id: { in: regionIds }, deletedAt: null },
              select: {
                id: true,
                name: true,
                slug: true,
                status: true,
                shortDescription: true,
                featuredImage: { select: { secureUrl: true } },
              },
            })
            .then((rows) => {
              for (const row of rows) {
                entityMap.set(`${SeoEntityType.REGION}:${row.id}`, {
                  title: row.name,
                  slug: row.slug,
                  publicPath: buildPublicPath(SeoEntityType.REGION, row.slug),
                  status: row.status,
                  fallbackDescription: row.shortDescription || null,
                  fallbackImageUrl: row.featuredImage?.secureUrl || null,
                });
              }
            })
        );
      }
      const pageIds = idsByType.get(SeoEntityType.PAGE);
      if (pageIds?.length && prisma.page?.findMany) {
        hydrateTasks.push(
          prisma.page
            .findMany({
              where: { id: { in: pageIds }, deletedAt: null },
              select: { id: true, title: true, slug: true, status: true },
            })
            .then((rows) => {
              for (const row of rows) {
                entityMap.set(`${SeoEntityType.PAGE}:${row.id}`, {
                  title: row.title,
                  slug: row.slug,
                  publicPath: buildPublicPath(SeoEntityType.PAGE, row.slug),
                  status: row.status,
                });
              }
            })
        );
      }

      await Promise.all(hydrateTasks);

      const enriched = records.map((r) => {
        const info = entityMap.get(`${r.entityType}:${r.entityId}`);
        return {
          ...r,
          entityTitle: info?.title || null,
          entitySlug: info?.slug || null,
          entityStatus: info?.status || null,
          publicPath: info?.publicPath || null,
          fallbackDescription: info?.fallbackDescription || null,
          fallbackImageUrl: info?.fallbackImageUrl || null,
          isOrphaned: !info,
        };
      });

      sendSuccess(res, enriched);
    } catch (err) {
      next(err);
    }
  });

  // Site-wide SEO health & coverage audit across all pages, treks, tours, regions, destinations, and blogs
  router.get('/audit', requirePermission('seo:read'), async (_req, res, next) => {
    try {
      const [entities, seoRows] = await Promise.all([
        fetchAllActiveEntities(),
        prisma.seoMetadata.findMany({
          orderBy: { updatedAt: 'desc' },
          include: {
            ogImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
          },
        }),
      ]);

      const seoByKey = new Map<string, (typeof seoRows)[number]>();
      for (const row of seoRows) {
        seoByKey.set(`${row.entityType}:${row.entityId}`, row);
      }

      const entityKeys = new Set<string>();
      const titleCounts = new Map<string, number>();
      const descCounts = new Map<string, number>();

      for (const e of entities) {
        const key = `${e.entityType}:${e.id}`;
        entityKeys.add(key);
        const seo = seoByKey.get(key);
        const titleNorm = (seo?.metaTitle || '').trim().toLowerCase();
        const descNorm = (seo?.metaDescription || '').trim().toLowerCase();
        if (titleNorm) titleCounts.set(titleNorm, (titleCounts.get(titleNorm) || 0) + 1);
        if (descNorm) descCounts.set(descNorm, (descCounts.get(descNorm) || 0) + 1);
      }

      const items = entities.map((e) => {
        const key = `${e.entityType}:${e.id}`;
        const seo = seoByKey.get(key) || null;
        const issues: SeoIssueCode[] = [];

        if (!seo) {
          issues.push('missing_seo');
        } else {
          const t = (seo.metaTitle || '').trim();
          const d = (seo.metaDescription || '').trim();
          const isHidden = (seo.robotsDirective || '').toLowerCase().includes('noindex');

          if (!t) issues.push('missing_title');
          else if (t.length < 25) issues.push('title_too_short');
          else if (t.length > 60) issues.push('title_too_long');

          if (!d) issues.push('missing_description');
          else if (d.length < 70) issues.push('desc_too_short');
          else if (d.length > 160) issues.push('desc_too_long');

          if (isHidden) issues.push('hidden_from_google');
          if (!seo.includeInSitemap) issues.push('excluded_from_sitemap');

          if (t && (titleCounts.get(t.toLowerCase()) || 0) > 1) {
            issues.push('duplicate_title');
          }
          if (d && (descCounts.get(d.toLowerCase()) || 0) > 1) {
            issues.push('duplicate_description');
          }
        }

        const health: 'good' | 'needs_tuning' | 'missing' | 'hidden' = !seo
          ? 'missing'
          : issues.includes('hidden_from_google')
          ? 'hidden'
          : issues.length === 0
          ? 'good'
          : 'needs_tuning';

        return {
          entityType: e.entityType,
          entityId: e.id,
          entityTitle: e.title,
          entitySlug: e.slug,
          entityStatus: e.status,
          publicPath: e.publicPath,
          fallbackDescription: e.fallbackDescription,
          fallbackImageUrl: e.fallbackImageUrl,
          entityUpdatedAt: e.updatedAt,
          hasCustomSeo: Boolean(seo),
          seo: seo
            ? {
                id: seo.id,
                metaTitle: seo.metaTitle,
                metaDescription: seo.metaDescription,
                canonicalUrl: seo.canonicalUrl,
                robotsDirective: seo.robotsDirective || 'index,follow',
                ogTitle: seo.ogTitle,
                ogDescription: seo.ogDescription,
                ogImageId: seo.ogImageId,
                ogImage: (seo as any).ogImage || null,
                includeInSitemap: seo.includeInSitemap,
                sitemapPriority: Number(seo.sitemapPriority),
                updatedAt: seo.updatedAt,
              }
            : null,
          issues,
          health,
        };
      });

      const orphanedSeo = seoRows
        .filter((row) => !entityKeys.has(`${row.entityType}:${row.entityId}`))
        .map((row) => ({
          id: row.id,
          entityType: row.entityType,
          entityId: row.entityId,
          metaTitle: row.metaTitle,
          updatedAt: row.updatedAt,
        }));

      const totalPages = items.length;
      const publishedPages = items.filter((i) => i.entityStatus === 'PUBLISHED').length;
      const customizedCount = items.filter((i) => i.hasCustomSeo).length;
      const missingSeoCount = items.filter((i) => !i.hasCustomSeo).length;
      const healthyCount = items.filter((i) => i.health === 'good').length;
      const hiddenCount = items.filter((i) => i.health === 'hidden').length;
      const needsAttentionCount = items.filter(
        (i) => i.health === 'missing' || i.health === 'needs_tuning'
      ).length;
      const sitemapCount = items.filter((i) => (i.seo ? i.seo.includeInSitemap : true)).length;
      const duplicateTitlesCount = Array.from(titleCounts.values()).filter((c) => c > 1).length;
      const duplicateDescriptionsCount = Array.from(descCounts.values()).filter((c) => c > 1).length;

      // Weighted health score: good = 100%, needs_tuning = 55%, hidden = 75%, missing = 0%
      const weightedSum = items.reduce((sum, item) => {
        if (item.health === 'good') return sum + 100;
        if (item.health === 'hidden') return sum + 75;
        if (item.health === 'needs_tuning') return sum + 55;
        return sum;
      }, 0);
      const healthScore = totalPages > 0 ? Math.round(weightedSum / totalPages) : 100;

      sendSuccess(res, {
        summary: {
          totalPages,
          publishedPages,
          customizedCount,
          missingSeoCount,
          healthyCount,
          needsAttentionCount,
          hiddenCount,
          sitemapCount,
          duplicateTitlesCount,
          duplicateDescriptionsCount,
          orphanedCount: orphanedSeo.length,
          healthScore,
        },
        items,
        orphanedSeo,
      });
    } catch (err) {
      next(err);
    }
  });

  // Human-readable entity picker so client users never paste UUIDs (supports type=ALL for redirect picker)
  router.get('/entities', requirePermission('seo:read'), async (req, res, next) => {
    try {
      const rawType = String(req.query.type || 'TREKKING_PACKAGE').toUpperCase();
      const q = String(req.query.q || '').trim();
      let items: Array<{
        id: string;
        title: string;
        slug: string;
        publicPath: string;
        entityType: SeoEntityType;
        hasSeo?: boolean;
        fallbackDescription?: string | null;
      }> = [];

      const existingSeo = prisma.seoMetadata?.findMany
        ? await prisma.seoMetadata.findMany({ select: { entityType: true, entityId: true } })
        : [];
      const seoSet = new Set(existingSeo.map((s) => `${s.entityType}:${s.entityId}`));

      const typesToFetch: SeoEntityType[] =
        rawType === 'ALL'
          ? [
              SeoEntityType.TREKKING_PACKAGE,
              SeoEntityType.TOUR_PACKAGE,
              SeoEntityType.REGION,
              SeoEntityType.DESTINATION,
              SeoEntityType.BLOG_POST,
              SeoEntityType.PAGE,
            ]
          : [rawType as SeoEntityType];

      const perTypeLimit = rawType === 'ALL' ? 15 : 60;

      const tasks: Array<Promise<void>> = [];

      if (typesToFetch.includes(SeoEntityType.TREKKING_PACKAGE) && prisma.trekkingPackage?.findMany) {
        tasks.push(
          prisma.trekkingPackage
            .findMany({
              where: {
                deletedAt: null,
                ...(q
                  ? {
                      OR: [
                        { title: { contains: q, mode: 'insensitive' } },
                        { slug: { contains: q, mode: 'insensitive' } },
                      ],
                    }
                  : {}),
              },
              take: perTypeLimit,
              orderBy: { title: 'asc' },
              select: { id: true, title: true, slug: true, shortDescription: true },
            })
            .then((rows) => {
              for (const r of rows) {
                items.push({
                  id: r.id,
                  title: r.title,
                  slug: r.slug,
                  entityType: SeoEntityType.TREKKING_PACKAGE,
                  publicPath: buildPublicPath(SeoEntityType.TREKKING_PACKAGE, r.slug),
                  hasSeo: seoSet.has(`${SeoEntityType.TREKKING_PACKAGE}:${r.id}`),
                  fallbackDescription: r.shortDescription || null,
                });
              }
            })
        );
      }

      if (typesToFetch.includes(SeoEntityType.TOUR_PACKAGE) && prisma.tourPackage?.findMany) {
        tasks.push(
          prisma.tourPackage
            .findMany({
              where: {
                deletedAt: null,
                ...(q
                  ? {
                      OR: [
                        { title: { contains: q, mode: 'insensitive' } },
                        { slug: { contains: q, mode: 'insensitive' } },
                      ],
                    }
                  : {}),
              },
              take: perTypeLimit,
              orderBy: { title: 'asc' },
              select: { id: true, title: true, slug: true, shortDescription: true },
            })
            .then((rows) => {
              for (const r of rows) {
                items.push({
                  id: r.id,
                  title: r.title,
                  slug: r.slug,
                  entityType: SeoEntityType.TOUR_PACKAGE,
                  publicPath: buildPublicPath(SeoEntityType.TOUR_PACKAGE, r.slug),
                  hasSeo: seoSet.has(`${SeoEntityType.TOUR_PACKAGE}:${r.id}`),
                  fallbackDescription: r.shortDescription || null,
                });
              }
            })
        );
      }

      if (typesToFetch.includes(SeoEntityType.BLOG_POST) && prisma.blogPost?.findMany) {
        tasks.push(
          prisma.blogPost
            .findMany({
              where: {
                deletedAt: null,
                ...(q
                  ? {
                      OR: [
                        { title: { contains: q, mode: 'insensitive' } },
                        { slug: { contains: q, mode: 'insensitive' } },
                      ],
                    }
                  : {}),
              },
              take: perTypeLimit,
              orderBy: { title: 'asc' },
              select: { id: true, title: true, slug: true, excerpt: true, contentJson: true },
            })
            .then((rows) => {
              for (const r of rows) {
                items.push({
                  id: r.id,
                  title: r.title,
                  slug: r.slug,
                  entityType: SeoEntityType.BLOG_POST,
                  publicPath: buildPublicPath(
                    SeoEntityType.BLOG_POST,
                    r.slug,
                    isNewsBlogPost(r.contentJson)
                  ),
                  hasSeo: seoSet.has(`${SeoEntityType.BLOG_POST}:${r.id}`),
                  fallbackDescription: r.excerpt || null,
                });
              }
            })
        );
      }

      if (typesToFetch.includes(SeoEntityType.DESTINATION) && prisma.destination?.findMany) {
        tasks.push(
          prisma.destination
            .findMany({
              where: {
                deletedAt: null,
                ...(q
                  ? {
                      OR: [
                        { name: { contains: q, mode: 'insensitive' } },
                        { slug: { contains: q, mode: 'insensitive' } },
                      ],
                    }
                  : {}),
              },
              take: perTypeLimit,
              orderBy: { name: 'asc' },
              select: { id: true, name: true, slug: true, shortDescription: true },
            })
            .then((rows) => {
              for (const r of rows) {
                items.push({
                  id: r.id,
                  title: r.name,
                  slug: r.slug,
                  entityType: SeoEntityType.DESTINATION,
                  publicPath: buildPublicPath(SeoEntityType.DESTINATION, r.slug),
                  hasSeo: seoSet.has(`${SeoEntityType.DESTINATION}:${r.id}`),
                  fallbackDescription: r.shortDescription || null,
                });
              }
            })
        );
      }

      if (typesToFetch.includes(SeoEntityType.REGION) && prisma.region?.findMany) {
        tasks.push(
          prisma.region
            .findMany({
              where: {
                deletedAt: null,
                ...(q
                  ? {
                      OR: [
                        { name: { contains: q, mode: 'insensitive' } },
                        { slug: { contains: q, mode: 'insensitive' } },
                      ],
                    }
                  : {}),
              },
              take: perTypeLimit,
              orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
              select: { id: true, name: true, slug: true, shortDescription: true },
            })
            .then((rows) => {
              for (const r of rows) {
                items.push({
                  id: r.id,
                  title: r.name,
                  slug: r.slug,
                  entityType: SeoEntityType.REGION,
                  publicPath: buildPublicPath(SeoEntityType.REGION, r.slug),
                  hasSeo: seoSet.has(`${SeoEntityType.REGION}:${r.id}`),
                  fallbackDescription: r.shortDescription || null,
                });
              }
            })
        );
      }

      if (typesToFetch.includes(SeoEntityType.PAGE) && prisma.page?.findMany) {
        tasks.push(
          prisma.page
            .findMany({
              where: {
                deletedAt: null,
                ...(q
                  ? {
                      OR: [
                        { title: { contains: q, mode: 'insensitive' } },
                        { slug: { contains: q, mode: 'insensitive' } },
                      ],
                    }
                  : {}),
              },
              take: perTypeLimit,
              orderBy: { title: 'asc' },
              select: { id: true, title: true, slug: true },
            })
            .then((rows) => {
              for (const r of rows) {
                items.push({
                  id: r.id,
                  title: r.title,
                  slug: r.slug,
                  entityType: SeoEntityType.PAGE,
                  publicPath: buildPublicPath(SeoEntityType.PAGE, r.slug),
                  hasSeo: seoSet.has(`${SeoEntityType.PAGE}:${r.id}`),
                  fallbackDescription: null,
                });
              }
            })
        );
      }

      await Promise.all(tasks);
      items.sort((a, b) => a.title.localeCompare(b.title));

      sendSuccess(res, items);
    } catch (err) {
      next(err);
    }
  });

  router.get('/redirects', requirePermission('seo:read'), async (_req, res, next) => {
    try {
      const redirects = await prisma.redirect.findMany({ orderBy: { sourcePath: 'asc' } });
      sendSuccess(res, analyzeRedirectChains(redirects));
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/redirects',
    requirePermission('seo:manage'),
    validate({ body: createRedirectSchema }),
    async (req, res, next) => {
      try {
        const existing = await prisma.redirect.findUnique({
          where: { sourcePath: req.body.sourcePath },
        });
        if (existing) {
          throw new ConflictError(`Redirect for '${req.body.sourcePath}' already exists`, 'REDIRECT_EXISTS');
        }

        if (req.body.isActive !== false) {
          const isCircular = await detectCircularRedirect(req.body.sourcePath, req.body.destinationPath);
          if (isCircular) {
            throw new ConflictError(
              'This redirect would create a circular loop with an existing redirect',
              'REDIRECT_LOOP'
            );
          }
        }

        const created = await prisma.redirect.create({
          data: {
            ...req.body,
            createdById: req.auth!.user.id,
          },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.create_redirect',
          entityType: 'redirect',
          entityId: created.id,
          summary: `Created ${created.redirectType} redirect ${created.sourcePath} -> ${created.destinationPath}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendCreated(res, created);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/redirects/bulk',
    requirePermission('seo:manage'),
    validate({ body: bulkRedirectSchema }),
    async (req, res, next) => {
      try {
        const { ids, action } = req.body as { ids: string[]; action: 'activate' | 'pause' | 'delete' };
        let count = 0;

        if (action === 'delete') {
          const result = await prisma.redirect.deleteMany({ where: { id: { in: ids } } });
          count = result.count;
        } else {
          const isActive = action === 'activate';
          const result = await prisma.redirect.updateMany({
            where: { id: { in: ids } },
            data: { isActive },
          });
          count = result.count;
        }

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: `seo.bulk_${action}_redirects`,
          entityType: 'redirect',
          summary: `Bulk ${action}d ${count} forwarded link(s)`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, { action, count });
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/redirects/:id',
    requirePermission('seo:manage'),
    validate({ params: idParamSchema, body: updateRedirectSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.redirect.findUnique({ where: { id } });
        if (!existing) throw new NotFoundError('Redirect not found', 'REDIRECT_NOT_FOUND');

        if (req.body.sourcePath && req.body.sourcePath !== existing.sourcePath) {
          const conflict = await prisma.redirect.findUnique({ where: { sourcePath: req.body.sourcePath } });
          if (conflict) throw new ConflictError(`Redirect for '${req.body.sourcePath}' already exists`, 'REDIRECT_EXISTS');
        }

        const nextSource = req.body.sourcePath ?? existing.sourcePath;
        const nextDest = req.body.destinationPath ?? existing.destinationPath;
        const nextActive = req.body.isActive ?? existing.isActive;

        if (nextSource === nextDest) {
          throw new ConflictError('Redirect sourcePath and destinationPath cannot be identical', 'REDIRECT_LOOP');
        }

        if (nextActive) {
          const isCircular = await detectCircularRedirect(nextSource, nextDest, id);
          if (isCircular) {
            throw new ConflictError(
              'This redirect would create a circular loop with an existing redirect',
              'REDIRECT_LOOP'
            );
          }
        }

        const updated = await prisma.redirect.update({
          where: { id },
          data: req.body,
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.update_redirect',
          entityType: 'redirect',
          entityId: id,
          summary: `Updated redirect ${updated.sourcePath} -> ${updated.destinationPath}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, updated);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/redirects/:id',
    requirePermission('seo:manage'),
    validate({ params: idParamSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.redirect.findUnique({ where: { id } });
        if (!existing) throw new NotFoundError('Redirect not found', 'REDIRECT_NOT_FOUND');
        await prisma.redirect.delete({ where: { id } });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.delete_redirect',
          entityType: 'redirect',
          entityId: id,
          summary: `Removed redirect ${existing.sourcePath} -> ${existing.destinationPath}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendNoContent(res);
      } catch (err) {
        next(err);
      }
    }
  );

  router.put(
    '/:entityType/:entityId',
    requirePermission('seo:manage'),
    validate({ params: seoEntityParamSchema, body: upsertSeoSchema }),
    async (req, res, next) => {
      try {
        const entityType = req.params.entityType as any;
        const entityId = String(req.params.entityId);
        const data = {
          ...req.body,
          ...(req.body.sitemapPriority !== undefined
            ? { sitemapPriority: new Prisma.Decimal(req.body.sitemapPriority.toFixed(1)) }
            : {}),
        };

        const saved = await prisma.seoMetadata.upsert({
          where: { entityType_entityId: { entityType, entityId } },
          update: data,
          create: { entityType, entityId, ...data },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.upsert',
          entityType: String(entityType),
          entityId,
          summary: `Updated SEO metadata for ${entityType} (${entityId})`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, saved);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/:entityType/:entityId',
    requirePermission('seo:manage'),
    validate({ params: seoEntityParamSchema }),
    async (req, res, next) => {
      try {
        const entityType = req.params.entityType as SeoEntityType;
        const entityId = String(req.params.entityId);
        const existing = await prisma.seoMetadata.findUnique({
          where: { entityType_entityId: { entityType, entityId } },
        });
        if (!existing) {
          throw new NotFoundError('SEO listing not found', 'SEO_NOT_FOUND');
        }

        await prisma.seoMetadata.delete({
          where: { entityType_entityId: { entityType, entityId } },
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'seo.delete',
          entityType: String(entityType),
          entityId,
          summary: `Reset custom SEO metadata for ${entityType} (${entityId})`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendNoContent(res);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}

export function createAdminSettingsRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  const settingInclude = {
    updatedBy: { select: { id: true, fullName: true, email: true } },
  } as const;

  router.get('/schema', requirePermission('settings:read'), (_req, res) => {
    sendSuccess(res, KNOWN_SETTINGS_SCHEMA);
  });

  router.get('/', requirePermission('settings:read'), async (_req, res, next) => {
    try {
      const settings = await prisma.siteSetting.findMany({
        orderBy: [{ group: 'asc' }, { key: 'asc' }],
        include: settingInclude,
      });
      sendSuccess(res, settings);
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/',
    requirePermission('settings:manage'),
    validate({ body: batchUpsertSettingsSchema }),
    async (req, res, next) => {
      try {
        const items = req.body.items as Array<{
          key: string;
          valueJson: Prisma.InputJsonValue;
          group: string;
          isPublic: boolean;
        }>;

        const saved = await Promise.all(
          items.map((item) =>
            prisma.siteSetting.upsert({
              where: { key: item.key },
              update: {
                valueJson: item.valueJson,
                group: item.group,
                isPublic: item.isPublic,
                updatedById: req.auth!.user.id,
              },
              create: {
                key: item.key,
                valueJson: item.valueJson,
                group: item.group,
                isPublic: item.isPublic,
                updatedById: req.auth!.user.id,
              },
              include: settingInclude,
            })
          )
        );

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'settings.batch_upsert',
          entityType: 'site_setting',
          entityId: saved[0]?.id,
          summary: `Updated ${saved.length} business setting${saved.length === 1 ? '' : 's'} (${items.map((i) => i.key).join(', ')})`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, saved);
      } catch (err) {
        next(err);
      }
    }
  );

  router.put(
    '/:key',
    requirePermission('settings:manage'),
    validate({ params: settingKeyParamSchema, body: upsertSettingSchema }),
    async (req, res, next) => {
      try {
        const key = String(req.params.key);
        const saved = await prisma.siteSetting.upsert({
          where: { key },
          update: {
            valueJson: req.body.valueJson,
            group: req.body.group,
            isPublic: req.body.isPublic,
            updatedById: req.auth!.user.id,
          },
          create: {
            key,
            valueJson: req.body.valueJson,
            group: req.body.group,
            isPublic: req.body.isPublic,
            updatedById: req.auth!.user.id,
          },
          include: settingInclude,
        });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'settings.upsert',
          entityType: 'site_setting',
          entityId: saved.id,
          summary: `Updated site setting "${key}"`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, saved);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/:key',
    requirePermission('settings:manage'),
    validate({ params: settingKeyParamSchema }),
    async (req, res, next) => {
      try {
        const key = String(req.params.key);
        const existing = await prisma.siteSetting.findUnique({ where: { key } });
        if (!existing) {
          throw new NotFoundError(`Site setting "${key}" not found`, 'SETTING_NOT_FOUND');
        }

        await prisma.siteSetting.delete({ where: { key } });

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'settings.delete',
          entityType: 'site_setting',
          entityId: existing.id,
          summary: `Deleted site setting "${key}"`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendNoContent(res);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
