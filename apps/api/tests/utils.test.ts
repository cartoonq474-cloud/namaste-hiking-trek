import { describe, expect, it } from 'vitest';
import {
  buildPaginationMeta,
  getPaginationOffsets,
  paginationQuerySchema,
  parseSortParam,
} from '../src/utils/pagination';
import { isValidSlug, toSlug } from '../src/utils/slug';

describe('E01 Utilities', () => {
  it('parses pagination query parameters with safe defaults and bounds', () => {
    const parsed = paginationQuerySchema.parse({ page: '2', limit: '25', q: '  everest  ' });
    expect(parsed).toEqual({ page: 2, limit: 25, q: 'everest' });
    expect(getPaginationOffsets(parsed.page, parsed.limit)).toEqual({ skip: 25, take: 25 });
    expect(buildPaginationMeta(2, 25, 39)).toEqual({
      page: 2,
      limit: 25,
      total: 39,
      totalPages: 2,
    });
    expect(() => paginationQuerySchema.parse({ limit: '500' })).toThrow();
  });

  it('parses whitelisted sort parameters safely', () => {
    const allowed = ['created_at', 'price_amount', 'title'] as const;
    expect(parseSortParam('price_amount:asc', allowed, 'created_at')).toEqual({
      field: 'price_amount',
      direction: 'asc',
    });
    expect(parseSortParam('evil_sql:asc', allowed, 'created_at', 'desc')).toEqual({
      field: 'created_at',
      direction: 'asc',
    });
  });

  it('generates and validates URL-safe slugs', () => {
    expect(toSlug('Everest Base Camp Trek (14 Days)!')).toBe('everest-base-camp-trek-14-days');
    expect(isValidSlug('everest-base-camp-trek')).toBe(true);
    expect(isValidSlug('Everest_Base_Camp')).toBe(false);
    expect(isValidSlug('')).toBe(false);
  });
});
