import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { sendSuccess } from '../../utils/response';

export function createPublicSiteConfigRouter(): Router {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const [settings, menus, redirects] = await Promise.all([
        prisma.siteSetting.findMany({
          where: { isPublic: true },
          select: { key: true, valueJson: true, group: true },
        }),
        prisma.navigationMenu.findMany({
          include: {
            items: {
              where: { isVisible: true },
              orderBy: { sortOrder: 'asc' },
            },
          },
        }),
        prisma.redirect.findMany({
          where: { isActive: true },
          select: { sourcePath: true, destinationPath: true, redirectType: true },
        }),
      ]);

      const settingsMap: Record<string, unknown> = {};
      for (const s of settings) {
        settingsMap[s.key] = s.valueJson;
      }

      sendSuccess(res, {
        settings: settingsMap,
        menus,
        redirects,
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
