import { Router } from 'express';
import {
  buildResponsiveCloudinaryUrl,
  buildVideoPosterUrl,
  destroyCloudinaryAsset,
  generateSignedUploadParams,
} from '../../config/cloudinary';
import { prisma } from '../../config/prisma';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { recordActivityLog } from '../../utils/audit';
import { ConflictError, NotFoundError } from '../../utils/httpError';
import { buildPaginationMeta, getPaginationOffsets } from '../../utils/pagination';
import { sendCreated, sendNoContent, sendSuccess } from '../../utils/response';
import {
  confirmUploadSchema,
  mediaIdParamSchema,
  mediaListQuerySchema,
  signUploadSchema,
  updateMediaSchema,
} from './media.validator';

function formatAssetResponse(asset: any) {
  const isVideo = asset.resourceType === 'video';
  return {
    ...asset,
    variants: {
      thumb: isVideo
        ? buildVideoPosterUrl(asset.secureUrl, 480)
        : buildResponsiveCloudinaryUrl(asset.secureUrl, 320, asset.resourceType, asset.format),
      card: buildResponsiveCloudinaryUrl(asset.secureUrl, 800, asset.resourceType, asset.format),
      hero: buildResponsiveCloudinaryUrl(asset.secureUrl, 1600, asset.resourceType, asset.format),
    },
  };
}

export function createAdminMediaRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/stats', requirePermission('media:read'), async (_req, res, next) => {
    try {
      const grouped = await prisma.mediaAsset.groupBy({
        by: ['folder'],
        where: { deletedAt: null },
        _count: { _all: true },
        _sum: { bytes: true },
      });
      const folders = grouped
        .map((g) => ({
          folder: g.folder,
          count: g._count._all,
          bytes: g._sum.bytes || 0,
        }))
        .sort((a, b) => a.folder.localeCompare(b.folder));
      const totalAssets = folders.reduce((sum, f) => sum + f.count, 0);
      const totalBytes = folders.reduce((sum, f) => sum + f.bytes, 0);
      sendSuccess(res, { totalAssets, totalBytes, folders });
    } catch (err) {
      next(err);
    }
  });

  router.get('/', requirePermission('media:read'), validate({ query: mediaListQuerySchema }), async (req, res, next) => {
    try {
      const { page, limit, folder, format, resourceType, q } = req.query as unknown as {
        page: number;
        limit: number;
        folder?: string;
        format?: string;
        resourceType?: 'image' | 'video';
        q?: string;
      };
      const { skip, take } = getPaginationOffsets(page, limit);
      const where = {
        deletedAt: null,
        ...(folder ? { folder } : {}),
        ...(format ? { format } : {}),
        ...(resourceType ? { resourceType } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: 'insensitive' as const } },
                { altText: { contains: q, mode: 'insensitive' as const } },
                { cloudinaryPublicId: { contains: q, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.mediaAsset.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                trekFeatured: true,
                trekGalleries: true,
                tourFeatured: true,
                tourGalleries: true,
                blogFeatured: true,
                blogGalleries: true,
                destinationFeatured: true,
                regionFeatured: true,
                seoOgImages: true,
                testimonialAvatars: true,
              },
            },
          },
        }),
        prisma.mediaAsset.count({ where }),
      ]);

      sendSuccess(res, rows.map(formatAssetResponse), 200, buildPaginationMeta(page, limit, total));
    } catch (err) {
      next(err);
    }
  });

  router.post('/sign-upload', requirePermission('media:upload'), validate({ body: signUploadSchema }), (req, res, next) => {
    try {
      const signed = generateSignedUploadParams(req.body);
      sendSuccess(res, signed);
    } catch (err) {
      next(err);
    }
  });

  router.post('/confirm', requirePermission('media:upload'), validate({ body: confirmUploadSchema }), async (req, res, next) => {
    try {
      const existing = await prisma.mediaAsset.findUnique({
        where: { cloudinaryPublicId: req.body.cloudinaryPublicId },
      });
      if (existing && !existing.deletedAt) {
        throw new ConflictError('A media asset with this Cloudinary public ID already exists', 'MEDIA_EXISTS');
      }

      const created = existing
        ? await prisma.mediaAsset.update({
            where: { id: existing.id },
            data: {
              ...req.body,
              deletedAt: null,
              uploadedById: req.auth!.user.id,
            },
          })
        : await prisma.mediaAsset.create({
            data: {
              ...req.body,
              uploadedById: req.auth!.user.id,
            },
          });

      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'media.upload',
        entityType: 'media_asset',
        entityId: created.id,
        summary: `Uploaded media asset ${created.cloudinaryPublicId}`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });

      sendCreated(res, formatAssetResponse(created));
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/:id',
    requirePermission('media:update'),
    validate({ params: mediaIdParamSchema, body: updateMediaSchema }),
    async (req, res, next) => {
      try {
        const id = String(req.params.id);
        const existing = await prisma.mediaAsset.findFirst({ where: { id, deletedAt: null } });
        if (!existing) throw new NotFoundError('Media asset not found', 'MEDIA_NOT_FOUND');

        const updated = await prisma.mediaAsset.update({
          where: { id },
          data: req.body,
        });

        if (
          req.body.cloudinaryPublicId &&
          req.body.cloudinaryPublicId !== existing.cloudinaryPublicId
        ) {
          await destroyCloudinaryAsset(existing.cloudinaryPublicId, existing.resourceType).catch(() => false);
        }

        await recordActivityLog({
          actorId: req.auth!.user.id,
          action: 'media.update',
          entityType: 'media_asset',
          entityId: updated.id,
          summary: `Updated metadata for media asset ${updated.cloudinaryPublicId}`,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        });

        sendSuccess(res, formatAssetResponse(updated));
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete('/:id', requirePermission('media:delete'), validate({ params: mediaIdParamSchema }), async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const asset = await prisma.mediaAsset.findFirst({
        where: { id, deletedAt: null },
        include: {
          _count: {
            select: {
              trekFeatured: true,
              trekGalleries: true,
              tourFeatured: true,
              tourGalleries: true,
              blogFeatured: true,
              blogGalleries: true,
              destinationFeatured: true,
              regionFeatured: true,
              seoOgImages: true,
              testimonialAvatars: true,
            },
          },
        },
      });
      if (!asset) throw new NotFoundError('Media asset not found', 'MEDIA_NOT_FOUND');

      const totalRefs = Object.values(asset._count).reduce((sum, n) => sum + n, 0);
      if (totalRefs > 0) {
        throw new ConflictError(
          `Cannot delete media asset: still referenced by ${totalRefs} content record(s). Replace or unlink it first.`,
          'MEDIA_IN_USE'
        );
      }

      await destroyCloudinaryAsset(asset.cloudinaryPublicId, asset.resourceType).catch(() => false);
      await prisma.mediaAsset.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      await recordActivityLog({
        actorId: req.auth!.user.id,
        action: 'media.delete',
        entityType: 'media_asset',
        entityId: asset.id,
        summary: `Deleted unreferenced media asset ${asset.cloudinaryPublicId}`,
        ipAddress: req.ip,
        userAgent: req.header('User-Agent'),
      });

      sendNoContent(res);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
