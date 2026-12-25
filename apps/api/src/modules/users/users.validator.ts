import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().trim().email().max(255),
  fullName: z.string().trim().min(2).max(160),
  password: z
    .string()
    .min(12, 'Password must be at least 12 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must include an uppercase letter')
    .regex(/[a-z]/, 'Password must include a lowercase letter')
    .regex(/[0-9]/, 'Password must include a number'),
  roleSlugs: z.array(z.string().min(1)).min(1),
  isActive: z.boolean().optional().default(true),
});

export const updateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(160).optional(),
  isActive: z.boolean().optional(),
  roleSlugs: z.array(z.string().min(1)).min(1).optional(),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid(),
});
