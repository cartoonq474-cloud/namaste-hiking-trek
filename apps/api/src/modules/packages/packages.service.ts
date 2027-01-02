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
  summary?: boolean;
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
    filter.summary
      ? prisma.trekkingPackage.findMany({
          where,
          skip,
          take,
          orderBy: { [field]: direction },
          select: {
            id: true,
            title: true,
            slug: true,
            shortDescription: true,
            durationDays: true,
            priceAmount: true,
            currency: true,
            difficulty: true,
            maxAltitudeM: true,
            isFeatured: true,
            sectionsData: true,
            region: { select: { id: true, name: true, slug: true } },
            featuredImage: { select: { id: true, secureUrl: true, altText: true, width: true, height: true } },
          },
        }).then((list) =>
          list.map(({ sectionsData, ...rest }) => {
            const hero = (sectionsData as { hero?: { galleryUrls?: Array<{ src?: string }> } } | null)?.hero;
            const rawSrc = hero?.galleryUrls?.[0]?.src || '';
            const heroImage = rawSrc ? rawSrc.replace(/^(\.\.\/)+/, '') : null;
            return { ...rest, heroImage };
          })
        )
      : prisma.trekkingPackage.findMany({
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
        ...(input.seo.metaTitle !== undefined && input.seo.ogTitle === undefined
          ? { ogTitle: input.seo.metaTitle }
          : {}),
        ...(input.seo.metaDescription !== undefined && input.seo.ogDescription === undefined
          ? { ogDescription: input.seo.metaDescription }
          : {}),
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

  // Optimistic concurrency guard: prevent two staff from silently overwriting each other
  if (input.expectedUpdatedAt) {
    const expectedMs = Date.parse(input.expectedUpdatedAt);
    if (!Number.isNaN(expectedMs) && existing.updatedAt.getTime() > expectedMs + 1000) {
      throw new ConflictError(
        'Another team member updated this trek while you had it open. Please refresh before saving.',
        'CONFLICT_STALE_WRITE'
      );
    }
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
        ...(input.seo.metaTitle !== undefined && input.seo.ogTitle === undefined
          ? { ogTitle: input.seo.metaTitle }
          : {}),
        ...(input.seo.metaDescription !== undefined && input.seo.ogDescription === undefined
          ? { ogDescription: input.seo.metaDescription }
          : {}),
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

async function generateUniqueTrekSlug(baseSlug: string): Promise<string> {
  const clean = toSlug(`${baseSlug}-copy`) || 'trek-copy';
  const taken = await prisma.trekkingPackage.findUnique({ where: { slug: clean }, select: { id: true } });
  if (!taken) return clean;
  for (let i = 2; i <= 50; i += 1) {
    const candidate = `${clean}-${i}`;
    const exists = await prisma.trekkingPackage.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!exists) return candidate;
  }
  return `${clean}-${Date.now()}`;
}

export async function duplicateTrekPackage(
  id: string,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const source = await prisma.trekkingPackage.findFirst({
    where: { id, deletedAt: null },
    include: {
      itineraries: { orderBy: { sortOrder: 'asc' } },
      highlights: { orderBy: { sortOrder: 'asc' } },
      inclusions: { orderBy: { sortOrder: 'asc' } },
      exclusions: { orderBy: { sortOrder: 'asc' } },
      packageDestinations: { orderBy: { displayOrder: 'asc' } },
      faqs: { where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!source) {
    throw new NotFoundError('Trekking package not found', 'TREK_NOT_FOUND');
  }

  const newSlug = await generateUniqueTrekSlug(source.slug);
  const newTitle = `${source.title} (Copy)`;

  const created = await prisma.$transaction(async (tx) => {
    const copy = await tx.trekkingPackage.create({
      data: {
        regionId: source.regionId,
        title: newTitle,
        slug: newSlug,
        shortDescription: source.shortDescription,
        fullDescription: source.fullDescription,
        durationDays: source.durationDays,
        priceAmount: source.priceAmount,
        currency: source.currency,
        difficulty: source.difficulty,
        maxAltitudeM: source.maxAltitudeM,
        bestSeason: source.bestSeason,
        groupSize: source.groupSize,
        accommodation: source.accommodation,
        transportation: source.transportation,
        meals: source.meals,
        startPoint: source.startPoint,
        endPoint: source.endPoint,
        altitudeKey: source.altitudeKey,
        weatherKey: source.weatherKey,
        sectionsData: source.sectionsData === null ? Prisma.JsonNull : (source.sectionsData as Prisma.InputJsonValue),
        featuredImageId: source.featuredImageId,
        isFeatured: false,
        displayOrder: source.displayOrder,
        status: PublicationStatus.DRAFT,
        createdById: actor.actorId,
        updatedById: actor.actorId,
      },
    });

    if (source.highlights.length) {
      await tx.trekkingHighlight.createMany({
        data: source.highlights.map((h) => ({ trekkingPackageId: copy.id, content: h.content, sortOrder: h.sortOrder })),
      });
    }
    if (source.inclusions.length) {
      await tx.trekkingInclusion.createMany({
        data: source.inclusions.map((i) => ({ trekkingPackageId: copy.id, content: i.content, sortOrder: i.sortOrder })),
      });
    }
    if (source.exclusions.length) {
      await tx.trekkingExclusion.createMany({
        data: source.exclusions.map((e) => ({ trekkingPackageId: copy.id, content: e.content, sortOrder: e.sortOrder })),
      });
    }
    if (source.itineraries.length) {
      await tx.trekkingItinerary.createMany({
        data: source.itineraries.map((d) => ({
          trekkingPackageId: copy.id,
          dayNumber: d.dayNumber,
          title: d.title,
          description: d.description,
          maxAltitudeM: d.maxAltitudeM,
          walkingHours: d.walkingHours,
          accommodation: d.accommodation,
          meals: d.meals,
          sortOrder: d.sortOrder,
        })),
      });
    }
    if (source.packageDestinations.length) {
      await tx.packageDestination.createMany({
        data: source.packageDestinations.map((pd) => ({
          destinationId: pd.destinationId,
          trekkingPackageId: copy.id,
          displayOrder: pd.displayOrder,
        })),
      });
    }
    if (source.faqs.length) {
      await tx.faq.createMany({
        data: source.faqs.map((f) => ({
          trekkingPackageId: copy.id,
          question: f.question,
          answer: f.answer,
          category: f.category,
          isFeatured: f.isFeatured,
          status: f.status,
          sortOrder: f.sortOrder,
        })),
      });
    }
    return copy;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'packages.duplicate',
    entityType: 'trekking_package',
    entityId: created.id,
    summary: `Duplicated trekking package "${source.title}" as "${created.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return created;
}

export async function getTrekReadiness(id: string) {
  const trek = await prisma.trekkingPackage.findFirst({
    where: { id, deletedAt: null },
    include: {
      _count: { select: { itineraries: true, highlights: true, inclusions: true, exclusions: true, faqs: true } },
    },
  });
  if (!trek) {
    throw new NotFoundError('Trekking package not found', 'TREK_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.TREKKING_PACKAGE, entityId: trek.id } },
  });

  const sections = (trek.sectionsData || {}) as Record<string, any>;
  const hasHeroPhoto = Boolean(trek.featuredImageId || sections?.hero?.galleryUrls?.[0]?.src);

  const checks = [
    { key: 'title', label: 'Clear trip title', passed: trek.title.trim().length >= 5, hint: 'Use a descriptive title travelers search for.' },
    { key: 'price', label: 'Price per person set', passed: Number(trek.priceAmount) > 0, hint: 'Add a starting price greater than zero.' },
    { key: 'summary', label: 'Short summary written', passed: trek.shortDescription.trim().length >= 20, hint: 'Write 1–2 inviting sentences for trip cards.' },
    { key: 'photo', label: 'Hero photo uploaded', passed: hasHeroPhoto, hint: 'Add at least one high-quality mountain photo.' },
    { key: 'itinerary', label: 'Day-by-day itinerary added', passed: trek._count.itineraries > 0, hint: 'Add at least one itinerary day.' },
    { key: 'highlights', label: 'Trip highlights listed', passed: trek._count.highlights > 0, hint: 'Add bullet points showing why this trip is special.' },
    { key: 'inclusions', label: 'What is included listed', passed: trek._count.inclusions > 0, hint: 'Let travelers know what their price covers.' },
    { key: 'seo', label: 'Google title & description', passed: Boolean(seo?.metaTitle?.trim() && seo?.metaDescription?.trim()), hint: 'Customize how this trek looks on Google.' },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  return {
    id: trek.id,
    title: trek.title,
    status: trek.status,
    ready: checks.filter((c) => ['title', 'price', 'summary', 'itinerary'].includes(c.key)).every((c) => c.passed),
    score: Math.round((passedCount / checks.length) * 100),
    passedCount,
    totalChecks: checks.length,
    checks,
  };
}

export async function bulkUpdateTrekStatus(
  ids: string[],
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const uniqueIds = Array.from(new Set(ids));
  const now = new Date();
  const res = await prisma.trekkingPackage.updateMany({
    where: { id: { in: uniqueIds }, deletedAt: null },
    data: {
      status: status as PublicationStatus,
      ...(status === 'PUBLISHED' ? { publishedAt: now } : {}),
      updatedById: actor.actorId,
    },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'packages.bulk_status',
    entityType: 'trekking_package',
    summary: `Updated ${res.count} trekking package(s) to ${status}`,
    metadata: { ids: uniqueIds, status },
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return { updatedCount: res.count, status };
}
