import { Prisma, PublicationStatus, SeoEntityType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets, parseSortParam } from '../../utils/pagination';
import { toSlug } from '../../utils/slug';

const ALLOWED_SORT_FIELDS = ['displayOrder', 'createdAt', 'priceAmount', 'durationDays', 'title'] as const;

export interface PublicTreksFilter {
  page: number;
  limit: number;
  q?: string;
  sort?: string;
  region?: string;
  difficulty?: any;
  minDays?: number;
  maxDays?: number;
  maxPrice?: number;
  featured?: boolean;
}

export interface AdminTreksFilter extends PublicTreksFilter {
  status?: PublicationStatus;
}

function buildPublishedWhere(now: Date): Prisma.TrekkingPackageWhereInput {
  return {
    deletedAt: null,
    OR: [
      { status: PublicationStatus.PUBLISHED },
      { status: PublicationStatus.SCHEDULED, scheduledAt: { lte: now } },
    ],
  };
}

export async function listPublicTreks(filter: PublicTreksFilter) {
  const now = new Date();
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);
  const { field, direction } = parseSortParam(filter.sort, ALLOWED_SORT_FIELDS, 'displayOrder', 'asc');

  const where: Prisma.TrekkingPackageWhereInput = {
    ...buildPublishedWhere(now),
    ...(filter.region ? { region: { slug: filter.region } } : {}),
    ...(filter.difficulty ? { difficulty: filter.difficulty } : {}),
    ...(filter.featured !== undefined ? { isFeatured: filter.featured } : {}),
    ...(filter.minDays !== undefined || filter.maxDays !== undefined
      ? {
          durationDays: {
            ...(filter.minDays !== undefined ? { gte: filter.minDays } : {}),
            ...(filter.maxDays !== undefined ? { lte: filter.maxDays } : {}),
          },
        }
      : {}),
    ...(filter.maxPrice !== undefined ? { priceAmount: { lte: new Prisma.Decimal(filter.maxPrice) } } : {}),
    ...(filter.q
      ? {
          AND: [
            {
              OR: [
                { title: { contains: filter.q, mode: 'insensitive' } },
                { shortDescription: { contains: filter.q, mode: 'insensitive' } },
                { slug: { contains: filter.q, mode: 'insensitive' } },
              ],
            },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.trekkingPackage.findMany({
      where,
      skip,
      take,
      orderBy: { [field]: direction },
      include: {
        region: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, altText: true, width: true, height: true } },
      },
    }),
    prisma.trekkingPackage.count({ where }),
  ]);

  return { data: rows, meta: buildPaginationMeta(filter.page, filter.limit, total) };
}

export async function getPublicTrekBySlug(slug: string) {
  const now = new Date();
  const trek = await prisma.trekkingPackage.findFirst({
    where: {
      slug,
      ...buildPublishedWhere(now),
    },
    include: {
      region: { select: { id: true, name: true, slug: true } },
      featuredImage: true,
      itineraries: { orderBy: [{ dayNumber: 'asc' }, { sortOrder: 'asc' }] },
      highlights: { orderBy: { sortOrder: 'asc' } },
      inclusions: { orderBy: { sortOrder: 'asc' } },
      exclusions: { orderBy: { sortOrder: 'asc' } },
      galleryImages: { orderBy: { sortOrder: 'asc' }, include: { mediaAsset: true } },
      packageDestinations: {
        orderBy: { displayOrder: 'asc' },
        include: { destination: { select: { id: true, name: true, slug: true } } },
      },
      faqs: { where: { status: PublicationStatus.PUBLISHED, deletedAt: null }, orderBy: { sortOrder: 'asc' } },
    },
  });

  if (!trek) {
    throw new NotFoundError(`Published trekking package '${slug}' not found`, 'TREK_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: {
      entityType_entityId: { entityType: SeoEntityType.TREKKING_PACKAGE, entityId: trek.id },
    },
    include: {
      ogImage: { select: { id: true, secureUrl: true, altText: true, title: true } },
    },
  });

  return { ...trek, seo };
}

export async function listAdminTreks(filter: AdminTreksFilter) {
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);
  const { field, direction } = parseSortParam(filter.sort, ALLOWED_SORT_FIELDS, 'createdAt', 'desc');

  const where: Prisma.TrekkingPackageWhereInput = {
    deletedAt: null,
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.region ? { region: { slug: filter.region } } : {}),
    ...(filter.difficulty ? { difficulty: filter.difficulty } : {}),
    ...(filter.q
      ? {
          OR: [
            { title: { contains: filter.q, mode: 'insensitive' } },
            { slug: { contains: filter.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.trekkingPackage.findMany({
      where,
      skip,
      take,
      orderBy: { [field]: direction },
      include: {
        region: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, altText: true } },
      },
    }),
    prisma.trekkingPackage.count({ where }),
  ]);

  return { data: rows, meta: buildPaginationMeta(filter.page, filter.limit, total) };
}

export async function getAdminTrekById(id: string) {
  const trek = await prisma.trekkingPackage.findFirst({
    where: { id, deletedAt: null },
    include: {
      region: { select: { id: true, name: true, slug: true } },
      featuredImage: true,
      itineraries: { orderBy: [{ dayNumber: 'asc' }, { sortOrder: 'asc' }] },
      highlights: { orderBy: { sortOrder: 'asc' } },
      inclusions: { orderBy: { sortOrder: 'asc' } },
      exclusions: { orderBy: { sortOrder: 'asc' } },
      galleryImages: { orderBy: { sortOrder: 'asc' }, include: { mediaAsset: true } },
      packageDestinations: {
        orderBy: { displayOrder: 'asc' },
        include: { destination: { select: { id: true, name: true, slug: true } } },
      },
      faqs: { where: { deletedAt: null }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
    },
  });

  if (!trek) {
    throw new NotFoundError('Trekking package not found', 'TREK_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: {
      entityType_entityId: { entityType: SeoEntityType.TREKKING_PACKAGE, entityId: trek.id },
    },
    include: {
      ogImage: { select: { id: true, secureUrl: true, altText: true, title: true } },
    },
  });

  return { ...trek, seo };
}

export async function createTrekPackage(
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const slug = input.slug || toSlug(input.title);
  if (!slug) {
    throw new BadRequestError('Unable to derive a valid slug from title', 'INVALID_SLUG');
  }

  const existing = await prisma.trekkingPackage.findUnique({ where: { slug } });
  if (existing) {
    throw new ConflictError(`A trekking package with slug '${slug}' already exists`, 'SLUG_EXISTS');
  }

  if (input.status === PublicationStatus.SCHEDULED && !input.scheduledAt) {
    throw new BadRequestError('scheduledAt is required when status is SCHEDULED', 'SCHEDULED_AT_REQUIRED');
  }

  const now = new Date();
  const created = await prisma.$transaction(async (tx) => {
    const pkg = await tx.trekkingPackage.create({
      data: {
        title: input.title,
        slug,
        regionId: input.regionId ?? null,
        shortDescription: input.shortDescription,
        fullDescription: input.fullDescription,
        durationDays: input.durationDays,
        priceAmount: new Prisma.Decimal(input.priceAmount),
        currency: input.currency || 'USD',
        difficulty: input.difficulty,
        maxAltitudeM: input.maxAltitudeM ?? null,
        bestSeason: input.bestSeason ?? null,
        groupSize: input.groupSize ?? null,
        accommodation: input.accommodation ?? null,
        transportation: input.transportation ?? null,
        meals: input.meals ?? null,
        startPoint: input.startPoint ?? null,
        endPoint: input.endPoint ?? null,
        altitudeKey: input.altitudeKey ?? null,
        weatherKey: input.weatherKey ?? null,
        sectionsData: input.sectionsData === null ? Prisma.JsonNull : input.sectionsData ?? undefined,
        featuredImageId: input.featuredImageId ?? null,
        isFeatured: input.isFeatured ?? false,
        displayOrder: input.displayOrder ?? 0,
        status: input.status ?? PublicationStatus.DRAFT,
        publishedAt: input.status === PublicationStatus.PUBLISHED ? now : null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
        createdById: actor.actorId,
        updatedById: actor.actorId,
      },
    });

    if (input.highlights?.length) {
      await tx.trekkingHighlight.createMany({
        data: input.highlights.map((content: string, idx: number) => ({
          trekkingPackageId: pkg.id,
          content,
          sortOrder: idx,
        })),
      });
    }
    if (input.inclusions?.length) {
      await tx.trekkingInclusion.createMany({
        data: input.inclusions.map((content: string, idx: number) => ({
          trekkingPackageId: pkg.id,
          content,
          sortOrder: idx,
        })),
      });
    }
    if (input.exclusions?.length) {
      await tx.trekkingExclusion.createMany({
        data: input.exclusions.map((content: string, idx: number) => ({
          trekkingPackageId: pkg.id,
          content,
          sortOrder: idx,
        })),
      });
    }
    if (input.itineraries?.length) {
      await tx.trekkingItinerary.createMany({
        data: input.itineraries.map((day: any, idx: number) => ({
          trekkingPackageId: pkg.id,
          dayNumber: day.dayNumber,
          title: day.title,
          description: day.description,
          maxAltitudeM: day.maxAltitudeM ?? null,
          walkingHours: day.walkingHours ?? null,
          accommodation: day.accommodation ?? null,
          meals: day.meals ?? null,
          sortOrder: idx,
        })),
      });
    }
    if (input.destinationIds?.length) {
      await tx.packageDestination.createMany({
        data: input.destinationIds.map((destinationId: string, idx: number) => ({
          destinationId,
          trekkingPackageId: pkg.id,
          displayOrder: idx,
        })),
      });
    }
    if (input.galleryImageIds?.length) {
      await tx.trekkingGalleryImage.createMany({
        data: input.galleryImageIds.map((mediaAssetId: string, idx: number) => ({
          trekkingPackageId: pkg.id,
          mediaAssetId,
          sortOrder: idx,
        })),
      });
    }
    if (input.faqs?.length) {
      await tx.faq.createMany({
        data: input.faqs.map((faq: any, idx: number) => ({
          trekkingPackageId: pkg.id,
          question: faq.question,
          answer: faq.answer,
          category: faq.category || 'general',
          isFeatured: faq.isFeatured ?? false,
          status: faq.status ?? PublicationStatus.PUBLISHED,
          sortOrder: idx,
        })),
      });
    }
    if (input.seo) {
      const seoData = {
        ...input.seo,
        ...(input.seo.structuredDataJson === null ? { structuredDataJson: Prisma.JsonNull } : {}),
      };
      await tx.seoMetadata.create({
        data: {
          entityType: SeoEntityType.TREKKING_PACKAGE,
          entityId: pkg.id,
          ...seoData,
        },
      });
    }

    return pkg;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'packages.create',
    entityType: 'trekking_package',
    entityId: created.id,
    summary: `Created trekking package "${created.title}" (${created.slug})`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return created;
}

export async function updateTrekPackage(
  id: string,
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.trekkingPackage.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Trekking package not found', 'TREK_NOT_FOUND');
  }

  if (input.slug && input.slug !== existing.slug) {
    const conflict = await prisma.trekkingPackage.findUnique({ where: { slug: input.slug } });
    if (conflict) {
      throw new ConflictError(`Slug '${input.slug}' is already in use`, 'SLUG_EXISTS');
    }
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const pkg = await tx.trekkingPackage.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.regionId !== undefined ? { regionId: input.regionId } : {}),
        ...(input.shortDescription !== undefined ? { shortDescription: input.shortDescription } : {}),
        ...(input.fullDescription !== undefined ? { fullDescription: input.fullDescription } : {}),
        ...(input.durationDays !== undefined ? { durationDays: input.durationDays } : {}),
        ...(input.priceAmount !== undefined ? { priceAmount: new Prisma.Decimal(input.priceAmount) } : {}),
        ...(input.currency !== undefined ? { currency: input.currency } : {}),
        ...(input.difficulty !== undefined ? { difficulty: input.difficulty } : {}),
        ...(input.maxAltitudeM !== undefined ? { maxAltitudeM: input.maxAltitudeM } : {}),
        ...(input.bestSeason !== undefined ? { bestSeason: input.bestSeason } : {}),
        ...(input.groupSize !== undefined ? { groupSize: input.groupSize } : {}),
        ...(input.accommodation !== undefined ? { accommodation: input.accommodation } : {}),
        ...(input.transportation !== undefined ? { transportation: input.transportation } : {}),
        ...(input.meals !== undefined ? { meals: input.meals } : {}),
        ...(input.startPoint !== undefined ? { startPoint: input.startPoint } : {}),
        ...(input.endPoint !== undefined ? { endPoint: input.endPoint } : {}),
        ...(input.altitudeKey !== undefined ? { altitudeKey: input.altitudeKey } : {}),
        ...(input.weatherKey !== undefined ? { weatherKey: input.weatherKey } : {}),
        ...(input.sectionsData !== undefined
          ? { sectionsData: input.sectionsData === null ? Prisma.JsonNull : input.sectionsData }
          : {}),
        ...(input.featuredImageId !== undefined ? { featuredImageId: input.featuredImageId } : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
        ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
        ...(input.status !== undefined
          ? {
              status: input.status,
              publishedAt:
                input.status === PublicationStatus.PUBLISHED && !existing.publishedAt ? now : existing.publishedAt,
            }
          : {}),
        ...(input.scheduledAt !== undefined
          ? { scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null }
          : {}),
        updatedById: actor.actorId,
      },
    });

    if (input.highlights) {
      await tx.trekkingHighlight.deleteMany({ where: { trekkingPackageId: id } });
      if (input.highlights.length) {
        await tx.trekkingHighlight.createMany({
          data: input.highlights.map((content: string, idx: number) => ({
            trekkingPackageId: id,
            content,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.inclusions) {
      await tx.trekkingInclusion.deleteMany({ where: { trekkingPackageId: id } });
      if (input.inclusions.length) {
        await tx.trekkingInclusion.createMany({
          data: input.inclusions.map((content: string, idx: number) => ({
            trekkingPackageId: id,
            content,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.exclusions) {
      await tx.trekkingExclusion.deleteMany({ where: { trekkingPackageId: id } });
      if (input.exclusions.length) {
        await tx.trekkingExclusion.createMany({
          data: input.exclusions.map((content: string, idx: number) => ({
            trekkingPackageId: id,
            content,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.itineraries) {
      await tx.trekkingItinerary.deleteMany({ where: { trekkingPackageId: id } });
      if (input.itineraries.length) {
        await tx.trekkingItinerary.createMany({
          data: input.itineraries.map((day: any, idx: number) => ({
            trekkingPackageId: id,
            dayNumber: day.dayNumber,
            title: day.title,
            description: day.description,
            maxAltitudeM: day.maxAltitudeM ?? null,
            walkingHours: day.walkingHours ?? null,
            accommodation: day.accommodation ?? null,
            meals: day.meals ?? null,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.destinationIds) {
      await tx.packageDestination.deleteMany({ where: { trekkingPackageId: id } });
      if (input.destinationIds.length) {
        await tx.packageDestination.createMany({
          data: input.destinationIds.map((destinationId: string, idx: number) => ({
            destinationId,
            trekkingPackageId: id,
            displayOrder: idx,
          })),
        });
      }
    }
    if (input.galleryImageIds) {
      await tx.trekkingGalleryImage.deleteMany({ where: { trekkingPackageId: id } });
      if (input.galleryImageIds.length) {
        await tx.trekkingGalleryImage.createMany({
          data: input.galleryImageIds.map((mediaAssetId: string, idx: number) => ({
            trekkingPackageId: id,
            mediaAssetId,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.faqs) {
      await tx.faq.deleteMany({ where: { trekkingPackageId: id } });
      if (input.faqs.length) {
        await tx.faq.createMany({
          data: input.faqs.map((faq: any, idx: number) => ({
            trekkingPackageId: id,
            question: faq.question,
            answer: faq.answer,
            category: faq.category || 'general',
            isFeatured: faq.isFeatured ?? false,
            status: faq.status ?? PublicationStatus.PUBLISHED,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.seo) {
      const seoData = {
        ...input.seo,
        ...(input.seo.structuredDataJson === null ? { structuredDataJson: Prisma.JsonNull } : {}),
      };
      await tx.seoMetadata.upsert({
        where: { entityType_entityId: { entityType: SeoEntityType.TREKKING_PACKAGE, entityId: id } },
        update: seoData,
        create: { entityType: SeoEntityType.TREKKING_PACKAGE, entityId: id, ...seoData },
      });
    }

    return pkg;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'packages.update',
    entityType: 'trekking_package',
    entityId: updated.id,
    summary: `Updated trekking package "${updated.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function updateTrekStatus(
  id: string,
  status: PublicationStatus,
  scheduledAt: string | null | undefined,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.trekkingPackage.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Trekking package not found', 'TREK_NOT_FOUND');
  }
  if (status === PublicationStatus.SCHEDULED && !scheduledAt) {
    throw new BadRequestError('scheduledAt is required when scheduling a package', 'SCHEDULED_AT_REQUIRED');
  }

  const now = new Date();
  const updated = await prisma.trekkingPackage.update({
    where: { id },
    data: {
      status,
      publishedAt: status === PublicationStatus.PUBLISHED ? existing.publishedAt ?? now : existing.publishedAt,
      scheduledAt: status === PublicationStatus.SCHEDULED && scheduledAt ? new Date(scheduledAt) : null,
      updatedById: actor.actorId,
    },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'packages.status_change',
    entityType: 'trekking_package',
    entityId: updated.id,
    summary: `Changed status of "${updated.title}" from ${existing.status} to ${status}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function softDeleteTrekPackage(
  id: string,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.trekkingPackage.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Trekking package not found', 'TREK_NOT_FOUND');
  }

  await prisma.trekkingPackage.update({
    where: { id },
    data: { deletedAt: new Date(), status: PublicationStatus.ARCHIVED, updatedById: actor.actorId },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'packages.delete',
    entityType: 'trekking_package',
    entityId: existing.id,
    summary: `Archived & soft-deleted trekking package "${existing.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });
}
