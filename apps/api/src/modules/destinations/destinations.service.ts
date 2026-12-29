import { Prisma, PublicationStatus, SeoEntityType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';
import { toSlug } from '../../utils/slug';

export async function listPublicDestinations(filter: {
  page: number;
  limit: number;
  region?: string;
  featured?: boolean;
  q?: string;
}) {
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);
  const where: Prisma.DestinationWhereInput = {
    deletedAt: null,
    status: PublicationStatus.PUBLISHED,
    ...(filter.region ? { region: { slug: filter.region } } : {}),
    ...(filter.featured !== undefined ? { isFeatured: filter.featured } : {}),
    ...(filter.q
      ? {
          OR: [
            { name: { contains: filter.q, mode: 'insensitive' } },
            { shortDescription: { contains: filter.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [destinations, total, regions] = await Promise.all([
    prisma.destination.findMany({
      where,
      skip,
      take,
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
        region: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, altText: true } },
      },
    }),
    prisma.destination.count({ where }),
    prisma.region.findMany({
      where: { deletedAt: null, status: PublicationStatus.PUBLISHED },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
        featuredImage: { select: { id: true, secureUrl: true, altText: true } },
      },
    }),
  ]);

  return {
    data: { destinations, regions },
    meta: buildPaginationMeta(filter.page, filter.limit, total),
  };
}

export async function getPublicDestinationBySlug(slug: string) {
  const destination = await prisma.destination.findFirst({
    where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
    include: {
      region: { select: { id: true, name: true, slug: true } },
      featuredImage: true,
      packageDestinations: {
        orderBy: { displayOrder: 'asc' },
        include: {
          trekkingPackage: {
            select: {
              id: true,
              title: true,
              slug: true,
              durationDays: true,
              priceAmount: true,
              currency: true,
              difficulty: true,
              status: true,
              deletedAt: true,
            },
          },
          tourPackage: {
            select: {
              id: true,
              title: true,
              slug: true,
              category: true,
              durationDays: true,
              priceAmount: true,
              currency: true,
              status: true,
              deletedAt: true,
            },
          },
        },
      },
    },
  });

  if (destination) {
    const seo = await prisma.seoMetadata.findUnique({
      where: { entityType_entityId: { entityType: SeoEntityType.DESTINATION, entityId: destination.id } },
    });
    return {
      kind: 'destination' as const,
      ...destination,
      linkedTreks: destination.packageDestinations
        .map((pd) => pd.trekkingPackage)
        .filter((p) => p && p.status === PublicationStatus.PUBLISHED && !p.deletedAt),
      linkedTours: destination.packageDestinations
        .map((pd) => pd.tourPackage)
        .filter((p) => p && p.status === PublicationStatus.PUBLISHED && !p.deletedAt),
      seo,
    };
  }

  // Also resolve regional hubs like /everest-region-treks
  const region = await prisma.region.findFirst({
    where: { slug, status: PublicationStatus.PUBLISHED, deletedAt: null },
    include: {
      featuredImage: true,
      destinations: {
        where: { status: PublicationStatus.PUBLISHED, deletedAt: null },
        orderBy: { displayOrder: 'asc' },
      },
      trekkingPackages: {
        where: { status: PublicationStatus.PUBLISHED, deletedAt: null },
        orderBy: { displayOrder: 'asc' },
      },
      tourPackages: {
        where: { status: PublicationStatus.PUBLISHED, deletedAt: null },
        orderBy: { displayOrder: 'asc' },
      },
    },
  });

  if (!region) {
    throw new NotFoundError(`Published destination or region '${slug}' not found`, 'DESTINATION_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.REGION, entityId: region.id } },
  });

  return { kind: 'region' as const, ...region, seo };
}

export async function listAdminDestinations(filter: { page: number; limit: number; status?: PublicationStatus; q?: string }) {
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);
  const where: Prisma.DestinationWhereInput = {
    deletedAt: null,
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.q ? { name: { contains: filter.q, mode: 'insensitive' } } : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.destination.findMany({
      where,
      skip,
      take,
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
        region: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
        _count: { select: { packageDestinations: true } },
      },
    }),
    prisma.destination.count({ where }),
  ]);

  return { data: rows, meta: buildPaginationMeta(filter.page, filter.limit, total) };
}

export async function createDestination(
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const slug = input.slug || toSlug(input.name);
  if (!slug) throw new BadRequestError('Invalid destination slug', 'INVALID_SLUG');

  const existing = await prisma.destination.findUnique({ where: { slug } });
  if (existing) {
    throw new ConflictError(`Destination slug '${slug}' already exists`, 'SLUG_EXISTS');
  }

  const now = new Date();
  const created = await prisma.$transaction(async (tx) => {
    const dest = await tx.destination.create({
      data: {
        name: input.name,
        slug,
        regionId: input.regionId ?? null,
        country: input.country || 'Nepal',
        shortDescription: input.shortDescription ?? null,
        description: input.description ?? null,
        altitudeMaxM: input.altitudeMaxM ?? null,
        bestSeason: input.bestSeason ?? null,
        featuredImageId: input.featuredImageId ?? null,
        isFeatured: input.isFeatured ?? false,
        displayOrder: input.displayOrder ?? 0,
        status: input.status ?? PublicationStatus.DRAFT,
        publishedAt: input.status === PublicationStatus.PUBLISHED ? now : null,
      },
    });

    if (input.trekkingPackageIds?.length) {
      await tx.packageDestination.createMany({
        data: input.trekkingPackageIds.map((trekkingPackageId: string, idx: number) => ({
          destinationId: dest.id,
          trekkingPackageId,
          displayOrder: idx,
        })),
      });
    }
    if (input.tourPackageIds?.length) {
      await tx.packageDestination.createMany({
        data: input.tourPackageIds.map((tourPackageId: string, idx: number) => ({
          destinationId: dest.id,
          tourPackageId,
          displayOrder: idx,
        })),
      });
    }
    return dest;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'destinations.create',
    entityType: 'destination',
    entityId: created.id,
    summary: `Created destination "${created.name}" (${created.slug})`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return created;
}

export async function updateDestinationStatus(
  id: string,
  status: PublicationStatus,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.destination.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Destination not found', 'DESTINATION_NOT_FOUND');

  const updated = await prisma.destination.update({
    where: { id },
    data: {
      status,
      publishedAt: status === PublicationStatus.PUBLISHED ? existing.publishedAt ?? new Date() : existing.publishedAt,
    },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'destinations.status_change',
    entityType: 'destination',
    entityId: updated.id,
    summary: `Changed destination "${updated.name}" status to ${status}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function softDeleteDestination(
  id: string,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.destination.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Destination not found', 'DESTINATION_NOT_FOUND');

  await prisma.destination.update({
    where: { id },
    data: { deletedAt: new Date(), status: PublicationStatus.ARCHIVED },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'destinations.delete',
    entityType: 'destination',
    entityId: existing.id,
    summary: `Archived & soft-deleted destination "${existing.name}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });
}

export async function listAdminRegions() {
  return prisma.region.findMany({
    where: { deletedAt: null },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    include: {
      featuredImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
      _count: { select: { destinations: true, trekkingPackages: true, tourPackages: true } },
    },
  });
}

export async function getAdminRegionById(id: string) {
  const region = await prisma.region.findFirst({
    where: { id, deletedAt: null },
    include: {
      featuredImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
      destinations: {
        where: { deletedAt: null },
        orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
        select: { id: true, name: true, slug: true, status: true, altitudeMaxM: true },
      },
      trekkingPackages: {
        where: { deletedAt: null },
        orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
        select: {
          id: true,
          title: true,
          slug: true,
          durationDays: true,
          priceAmount: true,
          currency: true,
          difficulty: true,
          maxAltitudeM: true,
          shortDescription: true,
          status: true,
          featuredImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
        },
      },
      tourPackages: {
        where: { deletedAt: null },
        orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
        select: { id: true, title: true, slug: true, durationDays: true, priceAmount: true, status: true },
      },
      _count: { select: { destinations: true, trekkingPackages: true, tourPackages: true } },
    },
  });
  if (!region) throw new NotFoundError('Region not found', 'REGION_NOT_FOUND');

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.REGION, entityId: region.id } },
    include: { ogImage: { select: { id: true, secureUrl: true, title: true, altText: true } } },
  });

  return { ...region, seo };
}

export async function createRegion(
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const slug = input.slug || toSlug(input.name);
  if (!slug) throw new BadRequestError('Invalid region slug', 'INVALID_SLUG');

  const existing = await prisma.region.findUnique({ where: { slug } });
  if (existing) throw new ConflictError(`Region slug '${slug}' already exists`, 'SLUG_EXISTS');

  const created = await prisma.$transaction(async (tx) => {
    const region = await tx.region.create({
      data: {
        name: input.name,
        slug,
        shortDescription: input.shortDescription ?? null,
        description: input.description ?? null,
        sectionsData: input.sectionsData === null ? Prisma.JsonNull : input.sectionsData ?? undefined,
        featuredImageId: input.featuredImageId ?? null,
        displayOrder: input.displayOrder ?? 0,
        status: input.status ?? PublicationStatus.DRAFT,
        publishedAt: input.status === PublicationStatus.PUBLISHED ? new Date() : null,
      },
    });

    if (input.seo) {
      await tx.seoMetadata.create({
        data: {
          entityType: SeoEntityType.REGION,
          entityId: region.id,
          metaTitle: input.seo.metaTitle || null,
          metaDescription: input.seo.metaDescription || null,
          canonicalUrl: input.seo.canonicalUrl || null,
          robotsDirective: input.seo.robotsDirective || null,
          ogTitle: input.seo.ogTitle || null,
          ogDescription: input.seo.ogDescription || null,
          ogImageId: input.seo.ogImageId ?? null,
          ogType: input.seo.ogType || 'website',
          includeInSitemap: input.seo.includeInSitemap ?? true,
          sitemapPriority: input.seo.sitemapPriority ?? 0.8,
        },
      });
    }

    return region;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'regions.create',
    entityType: 'region',
    entityId: created.id,
    summary: `Created region "${created.name}" (${created.slug})`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return created;
}

export async function getAdminDestinationById(id: string) {
  const dest = await prisma.destination.findFirst({
    where: { id, deletedAt: null },
    include: {
      region: { select: { id: true, name: true, slug: true } },
      featuredImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
    },
  });
  if (!dest) throw new NotFoundError('Destination not found', 'DESTINATION_NOT_FOUND');
  return dest;
}

export async function updateDestination(
  id: string,
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.destination.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Destination not found', 'DESTINATION_NOT_FOUND');

  if (input.slug && input.slug !== existing.slug) {
    const conflict = await prisma.destination.findUnique({ where: { slug: input.slug } });
    if (conflict) throw new ConflictError(`Destination slug '${input.slug}' already exists`, 'SLUG_EXISTS');
  }

  const updated = await prisma.destination.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.slug !== undefined ? { slug: input.slug } : {}),
      ...(input.regionId !== undefined ? { regionId: input.regionId } : {}),
      ...(input.country !== undefined ? { country: input.country } : {}),
      ...(input.shortDescription !== undefined ? { shortDescription: input.shortDescription } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.altitudeMaxM !== undefined ? { altitudeMaxM: input.altitudeMaxM } : {}),
      ...(input.bestSeason !== undefined ? { bestSeason: input.bestSeason } : {}),
      ...(input.featuredImageId !== undefined ? { featuredImageId: input.featuredImageId } : {}),
      ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
      ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
    },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'destinations.update',
    entityType: 'destination',
    entityId: updated.id,
    summary: `Updated destination "${updated.name}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function updateRegion(
  id: string,
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.region.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Region not found', 'REGION_NOT_FOUND');

  if (input.slug && input.slug !== existing.slug) {
    const conflict = await prisma.region.findUnique({ where: { slug: input.slug } });
    if (conflict) throw new ConflictError(`Region slug '${input.slug}' already exists`, 'SLUG_EXISTS');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const region = await tx.region.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.shortDescription !== undefined ? { shortDescription: input.shortDescription } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.sectionsData !== undefined
          ? { sectionsData: input.sectionsData === null ? Prisma.JsonNull : input.sectionsData }
          : {}),
        ...(input.featuredImageId !== undefined ? { featuredImageId: input.featuredImageId } : {}),
        ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
        ...(input.status !== undefined
          ? {
              status: input.status,
              publishedAt:
                input.status === PublicationStatus.PUBLISHED ? existing.publishedAt ?? new Date() : existing.publishedAt,
            }
          : {}),
      },
    });

    if (input.seo) {
      const seoPayload = {
        metaTitle: input.seo.metaTitle || null,
        metaDescription: input.seo.metaDescription || null,
        canonicalUrl: input.seo.canonicalUrl || null,
        robotsDirective: input.seo.robotsDirective || null,
        ogTitle: input.seo.ogTitle || null,
        ogDescription: input.seo.ogDescription || null,
        ogImageId: input.seo.ogImageId ?? null,
        ogType: input.seo.ogType || 'website',
        includeInSitemap: input.seo.includeInSitemap ?? true,
        sitemapPriority: input.seo.sitemapPriority ?? 0.8,
      };
      await tx.seoMetadata.upsert({
        where: { entityType_entityId: { entityType: SeoEntityType.REGION, entityId: region.id } },
        update: seoPayload,
        create: {
          entityType: SeoEntityType.REGION,
          entityId: region.id,
          ...seoPayload,
        },
      });
    }

    return region;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'regions.update',
    entityType: 'region',
    entityId: updated.id,
    summary: `Updated region "${updated.name}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function softDeleteRegion(
  id: string,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.region.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Region not found', 'REGION_NOT_FOUND');

  await prisma.region.update({
    where: { id },
    data: { deletedAt: new Date(), status: PublicationStatus.ARCHIVED },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'regions.delete',
    entityType: 'region',
    entityId: existing.id,
    summary: `Archived & soft-deleted region "${existing.name}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });
}
