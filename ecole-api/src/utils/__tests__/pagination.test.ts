import { describe, it, expect } from 'vitest';
import { buildPaginatedResult, toPrismaSkipTake, parsePagination } from '../../utils/pagination.js';

describe('toPrismaSkipTake', () => {
  it('calculates skip/take for page 1', () => {
    expect(toPrismaSkipTake({ page: 1, limit: 20 })).toEqual({ skip: 0, take: 20 });
  });

  it('calculates skip/take for page 3', () => {
    expect(toPrismaSkipTake({ page: 3, limit: 10 })).toEqual({ skip: 20, take: 10 });
  });
});

describe('buildPaginatedResult', () => {
  it('calculates totalPages correctly', () => {
    const result = buildPaginatedResult(['a', 'b', 'c'], 55, { page: 2, limit: 10 });
    expect(result.totalPages).toBe(6);
    expect(result.total).toBe(55);
    expect(result.page).toBe(2);
    expect(result.limit).toBe(10);
    expect(result.items).toHaveLength(3);
  });

  it('handles empty result', () => {
    const result = buildPaginatedResult([], 0, { page: 1, limit: 20 });
    expect(result.totalPages).toBe(0);
  });
});

describe('parsePagination', () => {
  it('returns defaults when no values provided', () => {
    expect(parsePagination()).toEqual({ page: 1, limit: 20 });
  });

  it('caps limit at MAX_LIMIT', () => {
    const result = parsePagination(1, 9999);
    expect(result.limit).toBe(100);
  });

  it('enforces minimum page of 1', () => {
    const result = parsePagination(0, 20);
    expect(result.page).toBe(1);
  });
});
