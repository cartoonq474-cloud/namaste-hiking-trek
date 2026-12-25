import { InquirySource, InquiryStatus } from '@prisma/client';
import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';

export const publicInquirySchema = z.object({
  customerName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(64).nullable().optional(),
  country: z.string().trim().max(100).nullable().optional(),
  trekkingPackageId: z.string().uuid().nullable().optional(),
  tourPackageId: z.string().uuid().nullable().optional(),
  packageSlug: z.string().trim().max(160).optional(),
  packageNameSnapshot: z.string().trim().max(220).nullable().optional(),
  preferredTravelDate: z.string().trim().max(32).nullable().optional(),
  travelerCount: z.coerce.number().int().min(1).max(100).nullable().optional(),
  message: z.string().trim().min(5).max(5000),
  source: z.nativeEnum(InquirySource).optional().default(InquirySource.CONTACT_FORM),
  sourcePageUrl: z.string().trim().max(500).nullable().optional(),
  _honey: z.string().optional(),
});

export const adminInquiriesQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(InquiryStatus).optional(),
  source: z.nativeEnum(InquirySource).optional(),
  assignedToId: z.string().uuid().optional(),
});

export const inquiryIdParamSchema = z.object({ id: z.string().uuid() });

export const updateInquiryStatusSchema = z.object({
  status: z.nativeEnum(InquiryStatus),
});

export const assignInquirySchema = z.object({
  assignedToId: z.string().uuid().nullable(),
});

export const createInquiryNoteSchema = z.object({
  note: z.string().trim().min(1).max(4000),
  isInternal: z.boolean().optional().default(true),
});

export const updateInquirySchema = z.object({
  customerName: z.string().trim().min(2).max(160).optional(),
  email: z.string().trim().email().max(255).optional(),
  phone: z.string().trim().max(64).nullable().optional(),
  country: z.string().trim().max(100).nullable().optional(),
  packageNameSnapshot: z.string().trim().max(220).nullable().optional(),
  preferredTravelDate: z.string().trim().max(32).nullable().optional(),
  travelerCount: z.coerce.number().int().min(1).max(100).nullable().optional(),
  message: z.string().trim().min(2).max(5000).optional(),
  status: z.nativeEnum(InquiryStatus).optional(),
});
