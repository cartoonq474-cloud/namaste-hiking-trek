import { z } from 'zod';
import type { PaginationMeta } from './response';

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(200).optional(),
  sort: z.string().trim().max(64).optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export function getPaginationOffsets(page: number, limit: number): { skip: number; take: number } {
  return {
    skip: (page - 1) * limit,
    take: limit,
  };
}

export function buildPaginationMeta(page: number, limit: number, total: number): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / limit),
  };
}

export function parseSortParam<T extends string>(
  sortRaw: string | undefined,
  allowedFields: readonly T[],
  defaultField: T,
  defaultDir: 'asc' | 'desc' = 'desc'
): { field: T; direction: 'asc' | 'desc' } {
  if (!sortRaw) {
    return { field: defaultField, direction: defaultDir };
  }
  const [rawField, rawDir] = sortRaw.split(':');
  const field = allowedFields.includes(rawField as T) ? (rawField as T) : defaultField;
  const direction = rawDir === 'asc' || rawDir === 'desc' ? rawDir : defaultDir;
  return { field, direction };
}
