import type { Prisma } from '@prisma/client';

/**
 * Prisma transaction client type — used by repositories to support transactions.
 * Pass as optional parameter to allow both standalone and transactional operations.
 */
export type PrismaTransaction = Prisma.TransactionClient;

/**
 * Paginated result wrapper returned by repositories.
 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Common filter fields for all list queries.
 */
export interface BaseFilters {
  page: number;
  limit: number;
}

/**
 * JWT payload stored in the token.
 */
export interface JwtPayload {
  sub: string;
  role: 'ADMIN' | 'TRAINER';
  iat?: number;
  exp?: number;
}

/**
 * The authenticated user attached to the request by the auth plugin.
 */
export interface AuthUser {
  id: string;
  role: 'ADMIN' | 'TRAINER';
}
