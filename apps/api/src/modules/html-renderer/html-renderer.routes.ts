import type { Request } from 'express';
import { Router } from 'express';
import type { PermissionCode } from '../../config/rbac-definitions';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { validate } from '../../middleware/validate';
import { ForbiddenError } from '../../utils/httpError';
import { sendSuccess } from '../../utils/response';
import { renderEntityHtml, resolveRepoRoot, type RenderEntityType } from './html-renderer.service';
import { renderHtmlBodySchema } from './html-renderer.validator';

const READ_PERMISSION_MAP: Record<RenderEntityType, PermissionCode> = {
  trek: 'packages:read',
  tour: 'tours:read',
  blog: 'blogs:read',
  page: 'pages:read',
  region: 'destinations:read',
};

const WRITE_PERMISSION_MAP: Record<RenderEntityType, PermissionCode[]> = {
  trek: ['packages:update', 'packages:publish'],
  tour: ['tours:update', 'tours:publish'],
  blog: ['blogs:update', 'blogs:publish'],
  page: ['pages:update', 'pages:publish'],
  region: ['destinations:update', 'destinations:publish'],
};

function assertRenderPermission(req: Request, entityType: RenderEntityType, writeToDisk: boolean): void {
  const user = req.auth!.user;
  if (user.roles.includes('super_admin')) return;

  const readPerm = READ_PERMISSION_MAP[entityType];
  if (!user.permissions.has(readPerm)) {
    throw new ForbiddenError(`Rendering HTML for ${entityType} requires ${readPerm} permission`, 'INSUFFICIENT_PERMISSIONS');
  }

  if (writeToDisk) {
    const writePerms = WRITE_PERMISSION_MAP[entityType];
    const hasWrite = writePerms.some((p) => user.permissions.has(p));
    if (!hasWrite) {
      throw new ForbiddenError(
        `Writing rendered ${entityType} HTML to disk requires one of: ${writePerms.join(', ')}`,
        'INSUFFICIENT_PERMISSIONS'
      );
    }
  }
}

export function createAdminRenderHtmlRouter(): Router {
  const router = Router();
  router.use(requireAuth, requireCsrf);

  router.get('/', (_req, res) => {
    const repoRoot = resolveRepoRoot();
    sendSuccess(res, {
      canWriteToDisk: Boolean(repoRoot),
      supportedEntityTypes: ['trek', 'tour', 'blog', 'page', 'region'],
    });
  });

  router.post('/', validate({ body: renderHtmlBodySchema }), async (req, res, next) => {
    try {
      const { entityType, entityId, writeToDisk } = req.body as {
        entityType: RenderEntityType;
        entityId: string;
        writeToDisk: boolean;
      };
      assertRenderPermission(req, entityType, writeToDisk);

      const result = await renderEntityHtml(
        entityType,
        entityId,
        { writeToDisk },
        {
          actorId: req.auth!.user.id,
          ipAddress: req.ip,
          userAgent: req.header('User-Agent'),
        }
      );

      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
