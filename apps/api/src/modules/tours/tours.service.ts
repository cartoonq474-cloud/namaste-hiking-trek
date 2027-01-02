import { Prisma, PublicationStatus, SeoEntityType, TourCategory } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets, parseSortParam } from '../../utils/pagination';
import { toSlug } from '../../utils/slug';

const ALLOWED_SORT_FIELDS = ['displayOrder', 'createdAt', 'priceAmount', 'durationDays', 'title'] as const;

export interface ToursFilter {
  page: number;
  limit: number;
  q?: string;
  sort?: string;
  category?: TourCategory;
  region?: string;
  featured?: boolean;
  status?: PublicationStatus;
}

function buildPublishedWhere(now: Date): Prisma.TourPackageWhereInput {
  return {
    deletedAt: null,
    OR: [
      { status: PublicationStatus.PUBLISHED },
      { status: PublicationStatus.SCHEDULED, scheduledAt: { lte: now } },
    ],
  };
}

export async function listPublicTours(filter: ToursFilter) {
  const now = new Date();
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);
  const { field, direction } = parseSortParam(filter.sort, ALLOWED_SORT_FIELDS, 'displayOrder', 'asc');

  const where: Prisma.TourPackageWhereInput = {
    ...buildPublishedWhere(now),
    ...(filter.category ? { category: filter.category } : {}),
    ...(filter.region ? { region: { slug: filter.region } } : {}),
    ...(filter.featured !== undefined ? { isFeatured: filter.featured } : {}),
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
    prisma.tourPackage.findMany({
      where,
      skip,
      take,
      orderBy: { [field]: direction },
      include: {
        region: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, altText: true, width: true, height: true } },
      },
    }),
    prisma.tourPackage.count({ where }),
  ]);

  return { data: rows, meta: buildPaginationMeta(filter.page, filter.limit, total) };
}

export async function getPublicTourBySlug(slug: string) {
  const now = new Date();
  const tour = await prisma.tourPackage.findFirst({
    where: { slug, ...buildPublishedWhere(now) },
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

  if (!tour) {
    throw new NotFoundError(`Published tour package '${slug}' not found`, 'TOUR_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.TOUR_PACKAGE, entityId: tour.id } },
    include: {
      ogImage: { select: { id: true, secureUrl: true, altText: true, title: true } },
    },
  });

  return { ...tour, seo };
}

export async function listAdminTours(filter: ToursFilter) {
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);
  const { field, direction } = parseSortParam(filter.sort, ALLOWED_SORT_FIELDS, 'createdAt', 'desc');

  const where: Prisma.TourPackageWhereInput = {
    deletedAt: null,
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.category ? { category: filter.category } : {}),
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
    prisma.tourPackage.findMany({
      where,
      skip,
      take,
      orderBy: { [field]: direction },
      include: {
        region: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, altText: true } },
      },
    }),
    prisma.tourPackage.count({ where }),
  ]);

  return { data: rows, meta: buildPaginationMeta(filter.page, filter.limit, total) };
}

export async function getAdminTourById(id: string) {
  const tour = await prisma.tourPackage.findFirst({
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

  if (!tour) {
    throw new NotFoundError('Tour package not found', 'TOUR_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.TOUR_PACKAGE, entityId: tour.id } },
    include: {
      ogImage: { select: { id: true, secureUrl: true, altText: true, title: true } },
    },
  });

  return { ...tour, seo };
}

export async function createTourPackage(
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const slug = input.slug || toSlug(input.title);
  if (!slug) {
    throw new BadRequestError('Unable to derive a valid slug from title', 'INVALID_SLUG');
  }

  const existing = await prisma.tourPackage.findUnique({ where: { slug } });
  if (existing) {
    throw new ConflictError(`A tour package with slug '${slug}' already exists`, 'SLUG_EXISTS');
  }

  if (input.status === PublicationStatus.SCHEDULED && !input.scheduledAt) {
    throw new BadRequestError('scheduledAt is required when status is SCHEDULED', 'SCHEDULED_AT_REQUIRED');
  }

  const now = new Date();
  const created = await prisma.$transaction(async (tx) => {
    const tour = await tx.tourPackage.create({
      data: {
        title: input.title,
        slug,
        category: input.category || TourCategory.CULTURAL,
        regionId: input.regionId ?? null,
        shortDescription: input.shortDescription,
        fullDescription: input.fullDescription,
        durationDays: input.durationDays,
        durationLabel: input.durationLabel ?? null,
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
      await tx.tourHighlight.createMany({
        data: input.highlights.map((content: string, idx: number) => ({
          tourPackageId: tour.id,
          content,
          sortOrder: idx,
        })),
      });
    }
    if (input.inclusions?.length) {
      await tx.tourInclusion.createMany({
        data: input.inclusions.map((content: string, idx: number) => ({
          tourPackageId: tour.id,
          content,
          sortOrder: idx,
        })),
      });
    }
    if (input.exclusions?.length) {
      await tx.tourExclusion.createMany({
        data: input.exclusions.map((content: string, idx: number) => ({
          tourPackageId: tour.id,
          content,
          sortOrder: idx,
        })),
      });
    }
    if (input.itineraries?.length) {
      await tx.tourItinerary.createMany({
        data: input.itineraries.map((day: any, idx: number) => ({
          tourPackageId: tour.id,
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
          tourPackageId: tour.id,
          displayOrder: idx,
        })),
      });
    }
    if (input.galleryImageIds?.length) {
      await tx.tourGalleryImage.createMany({
        data: input.galleryImageIds.map((mediaAssetId: string, idx: number) => ({
          tourPackageId: tour.id,
          mediaAssetId,
          sortOrder: idx,
        })),
      });
    }
    if (input.faqs?.length) {
      await tx.faq.createMany({
        data: input.faqs.map((faq: any, idx: number) => ({
          tourPackageId: tour.id,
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
        data: { entityType: SeoEntityType.TOUR_PACKAGE, entityId: tour.id, ...seoData },
      });
    }

    return tour;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'tours.create',
    entityType: 'tour_package',
    entityId: created.id,
    summary: `Created tour package "${created.title}" (${created.category})`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return created;
}

export async function updateTourPackage(
  id: string,
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.tourPackage.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Tour package not found', 'TOUR_NOT_FOUND');
  }

  if (input.expectedUpdatedAt) {
    const expectedMs = Date.parse(input.expectedUpdatedAt);
    if (!Number.isNaN(expectedMs) && existing.updatedAt.getTime() > expectedMs + 1000) {
      throw new ConflictError(
        'Another team member updated this tour while you had it open. Please refresh before saving.',
        'CONFLICT_STALE_WRITE'
      );
    }
  }

  if (input.slug && input.slug !== existing.slug) {
    const conflict = await prisma.tourPackage.findUnique({ where: { slug: input.slug } });
    if (conflict) {
      throw new ConflictError(`Slug '${input.slug}' is already in use`, 'SLUG_EXISTS');
    }
  }

  if (input.status === PublicationStatus.SCHEDULED && !input.scheduledAt && !existing.scheduledAt) {
    throw new BadRequestError('scheduledAt is required when status is SCHEDULED', 'SCHEDULED_AT_REQUIRED');
  }

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const tour = await tx.tourPackage.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.regionId !== undefined ? { regionId: input.regionId } : {}),
        ...(input.shortDescription !== undefined ? { shortDescription: input.shortDescription } : {}),
        ...(input.fullDescription !== undefined ? { fullDescription: input.fullDescription } : {}),
        ...(input.durationDays !== undefined ? { durationDays: input.durationDays } : {}),
        ...(input.durationLabel !== undefined ? { durationLabel: input.durationLabel } : {}),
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
      await tx.tourHighlight.deleteMany({ where: { tourPackageId: id } });
      if (input.highlights.length) {
        await tx.tourHighlight.createMany({
          data: input.highlights.map((content: string, idx: number) => ({
            tourPackageId: id,
            content,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.inclusions) {
      await tx.tourInclusion.deleteMany({ where: { tourPackageId: id } });
      if (input.inclusions.length) {
        await tx.tourInclusion.createMany({
          data: input.inclusions.map((content: string, idx: number) => ({
            tourPackageId: id,
            content,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.exclusions) {
      await tx.tourExclusion.deleteMany({ where: { tourPackageId: id } });
      if (input.exclusions.length) {
        await tx.tourExclusion.createMany({
          data: input.exclusions.map((content: string, idx: number) => ({
            tourPackageId: id,
            content,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.itineraries) {
      await tx.tourItinerary.deleteMany({ where: { tourPackageId: id } });
      if (input.itineraries.length) {
        await tx.tourItinerary.createMany({
          data: input.itineraries.map((day: any, idx: number) => ({
            tourPackageId: id,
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
      await tx.packageDestination.deleteMany({ where: { tourPackageId: id } });
      if (input.destinationIds.length) {
        await tx.packageDestination.createMany({
          data: input.destinationIds.map((destinationId: string, idx: number) => ({
            destinationId,
            tourPackageId: id,
            displayOrder: idx,
          })),
        });
      }
    }
    if (input.galleryImageIds) {
      await tx.tourGalleryImage.deleteMany({ where: { tourPackageId: id } });
      if (input.galleryImageIds.length) {
        await tx.tourGalleryImage.createMany({
          data: input.galleryImageIds.map((mediaAssetId: string, idx: number) => ({
            tourPackageId: id,
            mediaAssetId,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.faqs) {
      await tx.faq.deleteMany({ where: { tourPackageId: id } });
      if (input.faqs.length) {
        await tx.faq.createMany({
          data: input.faqs.map((faq: any, idx: number) => ({
            tourPackageId: id,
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
        where: { entityType_entityId: { entityType: SeoEntityType.TOUR_PACKAGE, entityId: id } },
        update: seoData,
        create: { entityType: SeoEntityType.TOUR_PACKAGE, entityId: id, ...seoData },
      });
    }

    return tour;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'tours.update',
    entityType: 'tour_package',
    entityId: updated.id,
    summary: `Updated tour package "${updated.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function updateTourStatus(
  id: string,
  status: PublicationStatus,
  scheduledAt: string | null | undefined,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.tourPackage.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Tour package not found', 'TOUR_NOT_FOUND');
  }
  if (status === PublicationStatus.SCHEDULED && !scheduledAt) {
    throw new BadRequestError('scheduledAt is required when scheduling a tour', 'SCHEDULED_AT_REQUIRED');
  }

  const now = new Date();
  const updated = await prisma.tourPackage.update({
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
    action: 'tours.status_change',
    entityType: 'tour_package',
    entityId: updated.id,
    summary: `Changed tour "${updated.title}" status to ${status}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function softDeleteTourPackage(
  id: string,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.tourPackage.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Tour package not found', 'TOUR_NOT_FOUND');
  }

  await prisma.tourPackage.update({
    where: { id },
    data: { deletedAt: new Date(), status: PublicationStatus.ARCHIVED, updatedById: actor.actorId },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'tours.delete',
    entityType: 'tour_package',
    entityId: existing.id,
    summary: `Archived & soft-deleted tour package "${existing.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });
}

async function generateUniqueTourSlug(baseSlug: string): Promise<string> {
  const clean = toSlug(`${baseSlug}-copy`) || 'tour-copy';
  const taken = await prisma.tourPackage.findUnique({ where: { slug: clean }, select: { id: true } });
  if (!taken) return clean;
  for (let i = 2; i <= 50; i += 1) {
    const candidate = `${clean}-${i}`;
    const exists = await prisma.tourPackage.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!exists) return candidate;
  }
  return `${clean}-${Date.now()}`;
}

export async function duplicateTourPackage(
  id: string,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const source = await prisma.tourPackage.findFirst({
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
    throw new NotFoundError('Tour package not found', 'TOUR_NOT_FOUND');
  }

  const newSlug = await generateUniqueTourSlug(source.slug);
  const newTitle = `${source.title} (Copy)`;

  const created = await prisma.$transaction(async (tx) => {
    const copy = await tx.tourPackage.create({
      data: {
        regionId: source.regionId,
        category: source.category,
        title: newTitle,
        slug: newSlug,
        shortDescription: source.shortDescription,
        fullDescription: source.fullDescription,
        durationDays: source.durationDays,
        durationLabel: source.durationLabel,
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
      await tx.tourHighlight.createMany({
        data: source.highlights.map((h) => ({ tourPackageId: copy.id, content: h.content, sortOrder: h.sortOrder })),
      });
    }
    if (source.inclusions.length) {
      await tx.tourInclusion.createMany({
        data: source.inclusions.map((i) => ({ tourPackageId: copy.id, content: i.content, sortOrder: i.sortOrder })),
      });
    }
    if (source.exclusions.length) {
      await tx.tourExclusion.createMany({
        data: source.exclusions.map((e) => ({ tourPackageId: copy.id, content: e.content, sortOrder: e.sortOrder })),
      });
    }
    if (source.itineraries.length) {
      await tx.tourItinerary.createMany({
        data: source.itineraries.map((d) => ({
          tourPackageId: copy.id,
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
          tourPackageId: copy.id,
          displayOrder: pd.displayOrder,
        })),
      });
    }
    if (source.faqs.length) {
      await tx.faq.createMany({
        data: source.faqs.map((f) => ({
          tourPackageId: copy.id,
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
    action: 'tours.duplicate',
    entityType: 'tour_package',
    entityId: created.id,
    summary: `Duplicated tour package "${source.title}" as "${created.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return created;
}

export async function getTourReadiness(id: string) {
  const tour = await prisma.tourPackage.findFirst({
    where: { id, deletedAt: null },
    include: {
      _count: { select: { itineraries: true, highlights: true, inclusions: true, exclusions: true, faqs: true } },
    },
  });
  if (!tour) {
    throw new NotFoundError('Tour package not found', 'TOUR_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.TOUR_PACKAGE, entityId: tour.id } },
  });

  const sections = (tour.sectionsData || {}) as Record<string, any>;
  const hasHeroPhoto = Boolean(tour.featuredImageId || sections?.hero?.galleryUrls?.[0]?.src);

  const checks = [
    { key: 'title', label: 'Clear tour title', passed: tour.title.trim().length >= 5, hint: 'Use a descriptive title travelers search for.' },
    { key: 'price', label: 'Price set', passed: Number(tour.priceAmount) > 0, hint: 'Add a starting price greater than zero.' },
    { key: 'summary', label: 'Short summary written', passed: tour.shortDescription.trim().length >= 20, hint: 'Write 1–2 inviting sentences for tour cards.' },
    { key: 'photo', label: 'Cover photo uploaded', passed: hasHeroPhoto, hint: 'Add at least one high-quality photo.' },
    { key: 'itinerary', label: 'Itinerary schedule added', passed: tour._count.itineraries > 0, hint: 'Add at least one day/stop.' },
    { key: 'highlights', label: 'Tour highlights listed', passed: tour._count.highlights > 0, hint: 'List what makes this tour memorable.' },
    { key: 'inclusions', label: 'What is included listed', passed: tour._count.inclusions > 0, hint: 'Explain what the tour price covers.' },
    { key: 'seo', label: 'Google title & description', passed: Boolean(seo?.metaTitle?.trim() && seo?.metaDescription?.trim()), hint: 'Customize how this tour appears on Google.' },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  return {
    id: tour.id,
    title: tour.title,
    status: tour.status,
    ready: checks.filter((c) => ['title', 'price', 'summary', 'itinerary'].includes(c.key)).every((c) => c.passed),
    score: Math.round((passedCount / checks.length) * 100),
    passedCount,
    totalChecks: checks.length,
    checks,
  };
}
