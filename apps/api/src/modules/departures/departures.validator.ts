import { PublicationStatus } from '@prisma/client';
import { z } from 'zod';

export const departureEntityTypeSchema = z.enum(['trek', 'tour']);

export const departureItemSchema = z.object({
  startDate: z.string().trim().min(1, 'Start date is required').max(64),
  endDate: z.string().trim().min(1, 'End date is required').max(64),
  spotsLeft: z.string().trim().max(60).optional().default('Available'),
  status: z.string().trim().max(60).optional().default('AVAILABLE'),
  price: z.string().trim().max(60).optional().default(''),
});

export const listAdminDeparturesQuerySchema = z.object({
  entityType: z.enum(['all', 'trek', 'tour']).optional().default('all'),
  packageStatus: z.nativeEnum(PublicationStatus).optional(),
  q: z.string().trim().max(160).optional(),
  region: z.string().trim().max(160).optional(),
});

export const listPublicDeparturesQuerySchema = z.object({
  entityType: z.enum(['all', 'trek', 'tour']).optional().default('all'),
  slug: z.string().trim().max(160).optional(),
  region: z.string().trim().max(160).optional(),
  includePast: z.coerce.boolean().optional().default(false),
});

export const departurePackageParamsSchema = z.object({
  entityType: departureEntityTypeSchema,
  packageId: z.string().uuid(),
});

export const departureItemParamsSchema = z.object({
  entityType: departureEntityTypeSchema,
  packageId: z.string().uuid(),
  index: z.coerce.number().int().min(0).max(59),
});

export const replacePackageDeparturesSchema = z.object({
  departures: z.array(departureItemSchema).max(60, 'Maximum 60 departure dates per package'),
  privateDatesEnabled: z.boolean().optional(),
  privateNote: z.string().trim().max(600).optional(),
  heading: z.string().trim().max(220).optional(),
  intro: z.string().trim().max(1000).optional(),
  expectedUpdatedAt: z.string().datetime().optional(),
});

export const appendPackageDeparturesSchema = z.object({
  items: z.array(departureItemSchema).min(1).max(60),
  sortChronologically: z.boolean().optional().default(true),
  expectedUpdatedAt: z.string().datetime().optional(),
});

export const updateDepartureItemSchema = z
  .object({
    startDate: z.string().trim().min(1).max(64).optional(),
    endDate: z.string().trim().min(1).max(64).optional(),
    spotsLeft: z.string().trim().max(60).optional(),
    status: z.string().trim().max(60).optional(),
    price: z.string().trim().max(60).optional(),
    expectedUpdatedAt: z.string().datetime().optional(),
  })
  .refine(
    (data) =>
      data.startDate !== undefined ||
      data.endDate !== undefined ||
      data.spotsLeft !== undefined ||
      data.status !== undefined ||
      data.price !== undefined,
    { message: 'At least one departure field must be provided' }
  );

export const bulkUpdateDeparturesSchema = z.object({
  targets: z
    .array(
      z.object({
        entityType: departureEntityTypeSchema,
        packageId: z.string().uuid(),
        index: z.number().int().min(0).max(59),
      })
    )
    .min(1)
    .max(200),
  action: z.enum(['set_status', 'delete']),
  status: z.string().trim().min(1).max(60).optional(),
  spotsLeft: z.string().trim().max(60).optional(),
}).refine(
  (data) => data.action !== 'set_status' || Boolean(data.status && data.status.trim().length > 0),
  { message: 'Status is required when action is set_status', path: ['status'] }
);

export const rollPastDeparturesSchema = z.object({
  targets: z
    .array(
      z.object({
        entityType: departureEntityTypeSchema,
        packageId: z.string().uuid(),
      })
    )
    .max(200)
    .optional(),
});
