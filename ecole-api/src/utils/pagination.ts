import type { PaginatedResult } from '../types/index.js';
import { VALIDATION } from '../config/validation.js';

/**
 * Pagination parameters extracted from query string.
 */
export interface PaginationParams {
  page: number;
  limit: number;
}

/**
 * Calculates Prisma's skip/take from page/limit.
 */
export function toPrismaSkipTake(params: PaginationParams): { skip: number; take: number } {
  return {
    skip: (params.page - 1) * params.limit,
    take: params.limit,
  };
}

/**
 * Assembles a PaginatedResult from items + total count + pagination params.
 */
export function buildPaginatedResult<T>(
  items: T[],
  total: number,
  params: PaginationParams,
): PaginatedResult<T> {
  return {
    items,
    total,
    page: params.page,
    limit: params.limit,
    totalPages: Math.ceil(total / params.limit),
  };
}

/**
 * Parses and validates pagination params from query string values.
 * Falls back to defaults if values are missing or out of range.
 */
export function parsePagination(
  rawPage?: number,
  rawLimit?: number,
): PaginationParams {
  const page = Math.max(
    VALIDATION.PAGINATION.DEFAULT_PAGE,
    Math.floor(rawPage ?? VALIDATION.PAGINATION.DEFAULT_PAGE),
  );
  const limit = Math.min(
    VALIDATION.PAGINATION.MAX_LIMIT,
    Math.max(1, Math.floor(rawLimit ?? VALIDATION.PAGINATION.DEFAULT_LIMIT)),
  );
  return { page, limit };
}
