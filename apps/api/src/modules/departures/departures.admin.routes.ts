import { Router, type Request } from 'express';
import { requireAuth } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { requireAnyPermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { ForbiddenError } from '../../utils/httpError';
import { sendCreated, sendSuccess } from '../../utils/response';
import {
  appendPackageDepartures,
  bulkUpdateDepartureItems,
  deleteSingleDepartureItem,
  listAdminDepartures,
  replacePackageDepartures,
  rollPastDeparturesForward,
  updateSingleDepartureItem,
  type DepartureAccessScope,
  type DepartureEntityType,
} from './departures.service';
import {
  appendPackageDeparturesSchema,
  bulkUpdateDeparturesSchema,
  departureItemParamsSchema,
  departurePackageParamsSchema,
  listAdminDeparturesQuerySchema,
  replacePackageDeparturesSchema,
  rollPastDeparturesSchema,
  updateDepartureItemSchema,
} from './departures.validator';

function getAccessScope(req: Request): DepartureAccessScope {
  const user = req.auth!.user;
  const isSuper = user.roles.includes('super_admin');
  return {
    canReadTreks: isSuper || user.permissions.has('packages:read'),
    canReadTours: isSuper || user.permissions.has('tours:read'),
    canUpdateTreks: isSuper || user.permissions.has('packages:update'),
    canUpdateTours: isSuper || user.permissions.has('tours:update'),
  };
}

function assertCanUpdateEntity(req: Request, entityType: DepartureEntityType) {
  const scope = getAccessScope(req);
  if (entityType === 'trek' && !scope.canUpdateTreks) {
    throw new ForbiddenError('Updating trek departures requires packages:update permission', 'INSUFFICIENT_PERMISSIONS');
  }
  if (entityType === 'tour' && !scope.canUpdateTours) {
    throw new ForbiddenError('Updating tour departures requires tours:update permission', 'INSUFFICIENT_PERMISSIONS');
  }
}

function getActor(req: Request) {
  return {
    actorId: req.auth!.user.id,
    ipAddress: req.ip,
    userAgent: req.header('User-Agent'),
  };
}

export function createAdminDeparturesRouter(): Router {
  const router = Router();

  router.use(requireAuth, requireCsrf);

  router.get(
    '/',
    requireAnyPermission('packages:read', 'tours:read'),
    validate({ query: listAdminDeparturesQuerySchema }),
    async (req, res, next) => {
      try {
        const result = await listAdminDepartures(req.query as any, getAccessScope(req));
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/bulk-update',
    requireAnyPermission('packages:update', 'tours:update'),
    validate({ body: bulkUpdateDeparturesSchema }),
    async (req, res, next) => {
      try {
        const targets = req.body.targets as Array<{ entityType: DepartureEntityType; packageId: string; index: number }>;
        for (const t of targets) {
          assertCanUpdateEntity(req, t.entityType);
        }
        const result = await bulkUpdateDepartureItems(req.body, getActor(req));
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/roll-past',
    requireAnyPermission('packages:update', 'tours:update'),
    validate({ body: rollPastDeparturesSchema }),
    async (req, res, next) => {
      try {
        const targets = req.body.targets as Array<{ entityType: DepartureEntityType; packageId: string }> | undefined;
        if (targets?.length) {
          for (const t of targets) {
            assertCanUpdateEntity(req, t.entityType);
          }
        }
        const result = await rollPastDeparturesForward(targets, getAccessScope(req), getActor(req));
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.put(
    '/:entityType/:packageId',
    requireAnyPermission('packages:update', 'tours:update'),
    validate({ params: departurePackageParamsSchema, body: replacePackageDeparturesSchema }),
    async (req, res, next) => {
      try {
        const entityType = req.params.entityType as DepartureEntityType;
        assertCanUpdateEntity(req, entityType);
        const result = await replacePackageDepartures(entityType, String(req.params.packageId), req.body, getActor(req));
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/:entityType/:packageId/items',
    requireAnyPermission('packages:update', 'tours:update'),
    validate({ params: departurePackageParamsSchema, body: appendPackageDeparturesSchema }),
    async (req, res, next) => {
      try {
        const entityType = req.params.entityType as DepartureEntityType;
        assertCanUpdateEntity(req, entityType);
        const result = await appendPackageDepartures(entityType, String(req.params.packageId), req.body, getActor(req));
        sendCreated(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.patch(
    '/:entityType/:packageId/items/:index',
    requireAnyPermission('packages:update', 'tours:update'),
    validate({ params: departureItemParamsSchema, body: updateDepartureItemSchema }),
    async (req, res, next) => {
      try {
        const entityType = req.params.entityType as DepartureEntityType;
        assertCanUpdateEntity(req, entityType);
        const result = await updateSingleDepartureItem(
          entityType,
          String(req.params.packageId),
          Number(req.params.index),
          req.body,
          getActor(req)
        );
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete(
    '/:entityType/:packageId/items/:index',
    requireAnyPermission('packages:update', 'tours:update'),
    validate({ params: departureItemParamsSchema }),
    async (req, res, next) => {
      try {
        const entityType = req.params.entityType as DepartureEntityType;
        assertCanUpdateEntity(req, entityType);
        const expectedUpdatedAt =
          typeof req.query.expectedUpdatedAt === 'string' ? req.query.expectedUpdatedAt : undefined;
        const result = await deleteSingleDepartureItem(
          entityType,
          String(req.params.packageId),
          Number(req.params.index),
          expectedUpdatedAt,
          getActor(req)
        );
        sendSuccess(res, result);
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
