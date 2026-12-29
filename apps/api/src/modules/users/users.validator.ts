import { z } from 'zod';
import { paginationQuerySchema } from '../../utils/pagination';

export const passwordPolicySchema = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .max(128, 'Password must be 128 characters or fewer')
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/[0-9]/, 'Password must include a number');

const avatarUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === '' || val.startsWith('/') || /^https?:\/\//i.test(val),
    'Avatar must be a valid URL or relative path'
  )
  .transform((val) => (val === '' ? null : val));

export const listUsersQuerySchema = paginationQuerySchema.extend({
  role: z.string().trim().max(64).optional(),
  status: z
    .enum(['all', 'active', 'inactive', 'locked', 'never_logged_in', 'archived'])
    .optional()
    .default('all'),
  sort: z.enum(['newest', 'name_asc', 'last_login']).optional().default('newest'),
});

export const createUserSchema = z.object({
  email: z.string().trim().email().max(255),
  fullName: z.string().trim().min(2).max(160),
  password: passwordPolicySchema,
  roleSlugs: z.array(z.string().min(1)).min(1),
  isActive: z.boolean().optional().default(true),
  avatarUrl: avatarUrlSchema.nullable().optional(),
});

export const updateUserSchema = z.object({
  email: z.string().trim().email().max(255).optional(),
  fullName: z.string().trim().min(2).max(160).optional(),
  isActive: z.boolean().optional(),
  roleSlugs: z.array(z.string().min(1)).min(1).optional(),
  avatarUrl: avatarUrlSchema.nullable().optional(),
});

export const resetUserPasswordSchema = z.object({
  newPassword: passwordPolicySchema,
});

export const userIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const sessionIdParamSchema = z.object({
  sessionId: z.string().uuid(),
});
