import { BookingRequestStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';

const decimalMoneySchema = z
  .union([z.number(), z.string()])
  .transform((val) => String(val).replace(/[$,\s]/g, '').trim())
  .refine((val) => /^\d+(\.\d{1,2})?$/.test(val), {
    message: 'Quoted price must be a valid non-negative decimal with up to 2 decimal places',
  });

export const publicBookingRequestSchema = z.object({
  customerName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(64).nullable().optional(),
  country: z.string().trim().max(100).nullable().optional(),
  trekkingPackageId: z.string().uuid().nullable().optional(),
  tourPackageId: z.string().uuid().nullable().optional(),
  packageSlug: z.string().trim().max(160).optional(),
  preferredStartDate: z.string().trim().max(32).nullable().optional(),
  travelerCount: z.coerce.number().int().min(1).max(100).default(1),
  specialRequests: z.string().trim().max(5000).nullable().optional(),
  _honey: z.string().optional(),
});

export const adminBookingsQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(BookingRequestStatus).optional(),
});

export const bookingIdParamSchema = z.object({ id: z.string().uuid() });

export const updateBookingRequestSchema = z.object({
  customerName: z.string().trim().min(2).max(160).optional(),
  phone: z.string().trim().max(64).nullable().optional(),
  country: z.string().trim().max(100).nullable().optional(),
  status: z.nativeEnum(BookingRequestStatus).optional(),
  quotedPriceAmount: decimalMoneySchema.nullable().optional(),
  currency: z.string().trim().toUpperCase().length(3).optional(),
  assignedToId: z.string().uuid().nullable().optional(),
  inquiryId: z.string().uuid().nullable().optional(),
  preferredStartDate: z.string().trim().max(32).nullable().optional(),
  travelerCount: z.number().int().min(1).max(100).optional(),
  specialRequests: z.string().trim().max(5000).nullable().optional(),
});
