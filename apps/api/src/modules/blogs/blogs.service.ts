import { Prisma, PublicationStatus, SeoEntityType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { recordActivityLog } from '../../utils/audit';
import { BadRequestError, ConflictError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';
import { estimateReadingTimeMinutes, sanitizeRichHtml } from '../../utils/sanitize';
import { toSlug } from '../../utils/slug';

function buildPublishedWhere(now: Date): Prisma.BlogPostWhereInput {
  return {
    deletedAt: null,
    OR: [
      { status: PublicationStatus.PUBLISHED },
      { status: PublicationStatus.SCHEDULED, scheduledAt: { lte: now } },
    ],
  };
}

function extractTextFromEditorialJson(contentJson: unknown): string {
  if (!contentJson || typeof contentJson !== 'object' || Array.isArray(contentJson)) return '';
  const doc = contentJson as Record<string, any>;
  const parts: string[] = [];

  if (typeof doc.lead === 'string') parts.push(doc.lead);
  if (Array.isArray(doc.intro)) {
    for (const p of doc.intro) if (typeof p === 'string') parts.push(p);
  }
  const tk = doc.keyTakeaways || doc.tldr;
  if (tk && tk.enabled !== false && Array.isArray(tk.items)) {
    if (typeof tk.title === 'string') parts.push(tk.title);
    for (const item of tk.items) if (typeof item === 'string') parts.push(item);
  }
  if (Array.isArray(doc.sections)) {
    for (const sec of doc.sections) {
      if (typeof sec?.title === 'string') parts.push(sec.title);
      if (Array.isArray(sec?.blocks)) {
        for (const block of sec.blocks) {
          if (typeof block?.html === 'string') parts.push(block.html);
          if (typeof block?.text === 'string') parts.push(block.text);
          if (typeof block?.heading === 'string') parts.push(block.heading);
          if (typeof block?.description === 'string') parts.push(block.description);
          if (Array.isArray(block?.paragraphs)) {
            for (const p of block.paragraphs) if (typeof p === 'string') parts.push(p);
          }
          if (Array.isArray(block?.items)) {
            for (const it of block.items) {
              if (typeof it === 'string') parts.push(it);
              else if (it && typeof it === 'object') {
                if (typeof it.question === 'string') parts.push(it.question);
                if (typeof it.answerHtml === 'string') parts.push(it.answerHtml);
                else if (typeof it.answerText === 'string') parts.push(it.answerText);
              }
            }
          }
          if (Array.isArray(block?.rows)) {
            for (const row of block.rows) {
              if (Array.isArray(row)) {
                for (const cell of row) if (typeof cell === 'string') parts.push(cell);
              }
            }
          }
        }
      }
    }
  }
  return parts.join(' ');
}

function deriveReadingTimeMinutes(sanitizedHtml: string | undefined, contentJson: unknown): number {
  const editorialText = extractTextFromEditorialJson(contentJson);
  const candidate = editorialText.trim().length > (sanitizedHtml || '').replace(/<[^>]+>/g, '').trim().length
    ? editorialText
    : sanitizedHtml || editorialText;
  return estimateReadingTimeMinutes(candidate);
}

function isNewsContentJson(contentJson: unknown): boolean {
  return Boolean(
    contentJson &&
      typeof contentJson === 'object' &&
      !Array.isArray(contentJson) &&
      (contentJson as Record<string, unknown>).postType === 'news'
  );
}

async function resolvePostTypeWhere(
  postType?: 'blog' | 'news' | 'all'
): Promise<Prisma.BlogPostWhereInput> {
  if (postType === 'news') {
    return {
      contentJson: {
        path: ['postType'],
        equals: 'news',
      },
    };
  }
  if (postType === 'blog') {
    // PostgreSQL evaluates `NOT (content_json #> '{postType}' = '"news"')` as NULL (dropped)
    // when `postType` is absent from `contentJson` (legacy blog posts). Querying positive news
    // IDs first and excluding them via `id: { notIn }` is SQL-safe for missing/null keys.
    const newsRows = await prisma.blogPost.findMany({
      where: {
        deletedAt: null,
        contentJson: {
          path: ['postType'],
          equals: 'news',
        },
      },
      select: { id: true },
    });
    const newsIds = newsRows.map((row) => row.id);
    return newsIds.length > 0 ? { id: { notIn: newsIds } } : {};
  }
  return {};
}

export async function listPublicBlogs(filter: {
  page: number;
  limit: number;
  category?: string;
  tag?: string;
  postType?: 'blog' | 'news' | 'all';
  featured?: boolean;
  q?: string;
}) {
  const now = new Date();
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);

  const where: Prisma.BlogPostWhereInput = {
    ...buildPublishedWhere(now),
    ...(await resolvePostTypeWhere(filter.postType)),
    ...(filter.category ? { category: { slug: filter.category } } : {}),
    ...(filter.tag ? { postTags: { some: { blogTag: { slug: filter.tag } } } } : {}),
    ...(filter.featured !== undefined ? { isFeatured: filter.featured } : {}),
    ...(filter.q
      ? {
          AND: [
            {
              OR: [
                { title: { contains: filter.q, mode: 'insensitive' } },
                { excerpt: { contains: filter.q, mode: 'insensitive' } },
              ],
            },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      skip,
      take,
      orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        readingTimeMin: true,
        isFeatured: true,
        publishedAt: true,
        updatedAt: true,
        contentJson: true,
        author: { select: { id: true, fullName: true, avatarUrl: true } },
        category: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, altText: true } },
        postTags: { include: { blogTag: { select: { id: true, name: true, slug: true } } } },
      },
    }),
    prisma.blogPost.count({ where }),
  ]);

  const data = rows.map((row) => {
    const json = row.contentJson && typeof row.contentJson === 'object' && !Array.isArray(row.contentJson)
      ? (row.contentJson as Record<string, any>)
      : null;
    const coverImageUrl =
      row.featuredImage?.secureUrl ||
      (typeof json?.coverImageUrl === 'string' && json.coverImageUrl) ||
      (typeof json?.coverImage === 'string' && json.coverImage) ||
      null;
    const authorDisplayName =
      (json?.author && typeof json.author.name === 'string' && json.author.name) ||
      row.author?.fullName ||
      null;
    const updatedDateLabel =
      (typeof json?.updatedDate === 'string' && json.updatedDate) || null;
    const postType: 'blog' | 'news' = json?.postType === 'news' ? 'news' : 'blog';
    const { contentJson: _omitted, ...rest } = row;
    return {
      ...rest,
      postType,
      coverImageUrl,
      authorDisplayName,
      updatedDateLabel,
    };
  });

  return { data, meta: buildPaginationMeta(filter.page, filter.limit, total) };
}

export async function getPublicBlogBySlug(slug: string, expectedPostType?: 'blog' | 'news') {
  const now = new Date();
  const post = await prisma.blogPost.findFirst({
    where: { slug, ...buildPublishedWhere(now) },
    include: {
      author: { select: { id: true, fullName: true, avatarUrl: true } },
      category: { select: { id: true, name: true, slug: true } },
      featuredImage: true,
      postTags: { include: { blogTag: true } },
      galleryImages: { orderBy: { sortOrder: 'asc' }, include: { mediaAsset: true } },
      relatedPosts: {
        orderBy: { sortOrder: 'asc' },
        include: {
          relatedPost: {
            select: {
              id: true,
              title: true,
              slug: true,
              excerpt: true,
              status: true,
              deletedAt: true,
              publishedAt: true,
              category: { select: { id: true, name: true, slug: true } },
              featuredImage: { select: { secureUrl: true, altText: true } },
            },
          },
        },
      },
    },
  });

  if (!post) {
    throw new NotFoundError(`Published blog article '${slug}' not found`, 'BLOG_NOT_FOUND');
  }

  const isNews = isNewsContentJson(post.contentJson);
  if (expectedPostType === 'news' && !isNews) {
    throw new NotFoundError(`Published news article '${slug}' not found`, 'NEWS_NOT_FOUND');
  }
  if (expectedPostType === 'blog' && isNews) {
    throw new NotFoundError(`Published blog article '${slug}' not found`, 'BLOG_NOT_FOUND');
  }

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.BLOG_POST, entityId: post.id } },
  });

  return {
    ...post,
    postType: isNews ? ('news' as const) : ('blog' as const),
    relatedPosts: post.relatedPosts
      .map((r) => r.relatedPost)
      .filter((p) => p && p.status === PublicationStatus.PUBLISHED && !p.deletedAt),
    seo,
  };
}

export async function listAdminBlogs(filter: {
  page: number;
  limit: number;
  status?: PublicationStatus;
  category?: string;
  postType?: 'blog' | 'news' | 'all';
  featured?: boolean;
  q?: string;
}) {
  const { skip, take } = getPaginationOffsets(filter.page, filter.limit);
  const where: Prisma.BlogPostWhereInput = {
    deletedAt: null,
    ...(await resolvePostTypeWhere(filter.postType)),
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.featured !== undefined ? { isFeatured: filter.featured } : {}),
    ...(filter.category
      ? {
          OR: [{ categoryId: filter.category }, { category: { slug: filter.category } }],
        }
      : {}),
    ...(filter.q
      ? {
          AND: [
            {
              OR: [
                { title: { contains: filter.q, mode: 'insensitive' } },
                { slug: { contains: filter.q, mode: 'insensitive' } },
                { excerpt: { contains: filter.q, mode: 'insensitive' } },
              ],
            },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      skip,
      take,
      orderBy: [{ isFeatured: 'desc' }, { updatedAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        author: { select: { id: true, fullName: true } },
        category: { select: { id: true, name: true, slug: true } },
        featuredImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
        postTags: { include: { blogTag: { select: { id: true, name: true, slug: true } } } },
      },
    }),
    prisma.blogPost.count({ where }),
  ]);

  return { data: rows, meta: buildPaginationMeta(filter.page, filter.limit, total) };
}

export async function createBlogPost(
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const slug = input.slug || toSlug(input.title);
  if (!slug) throw new BadRequestError('Unable to derive a valid slug', 'INVALID_SLUG');

  const existing = await prisma.blogPost.findUnique({ where: { slug } });
  if (existing) throw new ConflictError(`Blog slug '${slug}' already exists`, 'SLUG_EXISTS');

  if (input.status === PublicationStatus.SCHEDULED && !input.scheduledAt) {
    throw new BadRequestError('scheduledAt is required when scheduling a blog post', 'SCHEDULED_AT_REQUIRED');
  }

  const editorialText = extractTextFromEditorialJson(input.contentJson);
  const rawHtml = typeof input.contentHtml === 'string' ? input.contentHtml : '';
  const sanitizedHtml = sanitizeRichHtml(rawHtml);
  const plainHtmlLen = sanitizedHtml.replace(/<[^>]+>/g, '').trim().length;
  if (plainHtmlLen < 10 && editorialText.trim().length < 10) {
    throw new BadRequestError('Article content must include at least 10 characters of text', 'CONTENT_REQUIRED');
  }

  const readingTimeMin = deriveReadingTimeMinutes(sanitizedHtml, input.contentJson);
  const now = new Date();

  const created = await prisma.$transaction(async (tx) => {
    const post = await tx.blogPost.create({
      data: {
        title: input.title,
        slug,
        excerpt: input.excerpt ?? null,
        contentJson: input.contentJson ?? { type: 'doc', content: [] },
        contentHtmlSanitized: sanitizedHtml || `<p>${editorialText.slice(0, 500)}</p>`,
        readingTimeMin,
        authorId: actor.actorId,
        categoryId: input.categoryId ?? null,
        featuredImageId: input.featuredImageId ?? null,
        isFeatured: input.isFeatured ?? false,
        status: input.status ?? PublicationStatus.DRAFT,
        publishedAt: input.status === PublicationStatus.PUBLISHED ? now : null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      },
    });

    if (input.tagIds?.length) {
      await tx.blogPostTag.createMany({
        data: input.tagIds.map((blogTagId: string) => ({ blogPostId: post.id, blogTagId })),
      });
    }
    if (input.relatedPostIds?.length) {
      await tx.blogRelatedPost.createMany({
        data: input.relatedPostIds
          .filter((rid: string) => rid !== post.id)
          .map((relatedPostId: string, idx: number) => ({
            blogPostId: post.id,
            relatedPostId,
            sortOrder: idx,
          })),
      });
    }
    if (input.seo) {
      await tx.seoMetadata.create({
        data: { entityType: SeoEntityType.BLOG_POST, entityId: post.id, ...input.seo },
      });
    }

    return post;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'blogs.create',
    entityType: 'blog_post',
    entityId: created.id,
    summary: `Created blog article "${created.title}" (${created.slug})`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return created;
}

export async function updateBlogStatus(
  id: string,
  status: PublicationStatus,
  scheduledAt: string | null | undefined,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.blogPost.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Blog post not found', 'BLOG_NOT_FOUND');

  if (status === PublicationStatus.SCHEDULED && !scheduledAt) {
    throw new BadRequestError('scheduledAt is required when scheduling a blog post', 'SCHEDULED_AT_REQUIRED');
  }

  const updated = await prisma.blogPost.update({
    where: { id },
    data: {
      status,
      publishedAt: status === PublicationStatus.PUBLISHED ? existing.publishedAt ?? new Date() : existing.publishedAt,
      scheduledAt: status === PublicationStatus.SCHEDULED && scheduledAt ? new Date(scheduledAt) : null,
    },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'blogs.status_change',
    entityType: 'blog_post',
    entityId: updated.id,
    summary: `Changed blog "${updated.title}" status to ${status}`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}

export async function softDeleteBlogPost(
  id: string,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.blogPost.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Blog post not found', 'BLOG_NOT_FOUND');

  await prisma.blogPost.update({
    where: { id },
    data: { deletedAt: new Date(), status: PublicationStatus.ARCHIVED },
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'blogs.delete',
    entityType: 'blog_post',
    entityId: existing.id,
    summary: `Archived & soft-deleted blog article "${existing.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });
}

export async function getAdminBlogById(id: string) {
  const post = await prisma.blogPost.findFirst({
    where: { id, deletedAt: null },
    include: {
      author: { select: { id: true, fullName: true, avatarUrl: true } },
      category: { select: { id: true, name: true, slug: true } },
      featuredImage: { select: { id: true, secureUrl: true, title: true, altText: true } },
      postTags: { include: { blogTag: true } },
      galleryImages: { orderBy: { sortOrder: 'asc' }, include: { mediaAsset: true } },
      relatedPosts: {
        orderBy: { sortOrder: 'asc' },
        include: {
          relatedPost: {
            select: {
              id: true,
              title: true,
              slug: true,
              excerpt: true,
              status: true,
              category: { select: { id: true, name: true, slug: true } },
              featuredImage: { select: { secureUrl: true, altText: true } },
            },
          },
        },
      },
    },
  });
  if (!post) throw new NotFoundError('Blog post not found', 'BLOG_NOT_FOUND');

  const seo = await prisma.seoMetadata.findUnique({
    where: { entityType_entityId: { entityType: SeoEntityType.BLOG_POST, entityId: post.id } },
  });

  return { ...post, seo };
}

export async function updateBlogPost(
  id: string,
  input: any,
  actor: { actorId: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.blogPost.findFirst({ where: { id, deletedAt: null } });
  if (!existing) throw new NotFoundError('Blog post not found', 'BLOG_NOT_FOUND');

  if (input.slug && input.slug !== existing.slug) {
    const conflict = await prisma.blogPost.findUnique({ where: { slug: input.slug } });
    if (conflict) throw new ConflictError(`Blog slug '${input.slug}' already exists`, 'SLUG_EXISTS');
  }

  if (input.status === PublicationStatus.SCHEDULED && !input.scheduledAt && !existing.scheduledAt) {
    throw new BadRequestError('scheduledAt is required when scheduling a blog post', 'SCHEDULED_AT_REQUIRED');
  }

  const sanitizedHtml =
    input.contentHtml !== undefined ? sanitizeRichHtml(input.contentHtml) : undefined;
  const shouldRecalcReadTime = sanitizedHtml !== undefined || input.contentJson !== undefined;
  const readingTimeMin = shouldRecalcReadTime
    ? deriveReadingTimeMinutes(
        sanitizedHtml ?? existing.contentHtmlSanitized ?? '',
        input.contentJson !== undefined ? input.contentJson : existing.contentJson
      )
    : undefined;

  const updated = await prisma.$transaction(async (tx) => {
    const post = await tx.blogPost.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.excerpt !== undefined ? { excerpt: input.excerpt } : {}),
        ...(input.contentJson !== undefined ? { contentJson: input.contentJson } : {}),
        ...(sanitizedHtml !== undefined ? { contentHtmlSanitized: sanitizedHtml } : {}),
        ...(readingTimeMin !== undefined ? { readingTimeMin } : {}),
        ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
        ...(input.featuredImageId !== undefined ? { featuredImageId: input.featuredImageId } : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
        ...(input.scheduledAt !== undefined
          ? { scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null }
          : {}),
        ...(input.status !== undefined
          ? {
              status: input.status,
              publishedAt:
                input.status === PublicationStatus.PUBLISHED ? existing.publishedAt ?? new Date() : existing.publishedAt,
            }
          : {}),
      },
    });

    if (input.tagIds) {
      await tx.blogPostTag.deleteMany({ where: { blogPostId: id } });
      if (input.tagIds.length) {
        await tx.blogPostTag.createMany({
          data: input.tagIds.map((blogTagId: string) => ({ blogPostId: id, blogTagId })),
        });
      }
    }
    if (input.relatedPostIds) {
      await tx.blogRelatedPost.deleteMany({ where: { blogPostId: id } });
      const uniqueRelated = (input.relatedPostIds as string[]).filter((rid) => rid !== id);
      if (uniqueRelated.length) {
        await tx.blogRelatedPost.createMany({
          data: uniqueRelated.map((relatedPostId, idx) => ({
            blogPostId: id,
            relatedPostId,
            sortOrder: idx,
          })),
        });
      }
    }
    if (input.seo) {
      await tx.seoMetadata.upsert({
        where: { entityType_entityId: { entityType: SeoEntityType.BLOG_POST, entityId: id } },
        update: input.seo,
        create: { entityType: SeoEntityType.BLOG_POST, entityId: id, ...input.seo },
      });
    }

    return post;
  });

  await recordActivityLog({
    actorId: actor.actorId,
    action: 'blogs.update',
    entityType: 'blog_post',
    entityId: updated.id,
    summary: `Updated blog article "${updated.title}"`,
    ipAddress: actor.ipAddress,
    userAgent: actor.userAgent,
  });

  return updated;
}
