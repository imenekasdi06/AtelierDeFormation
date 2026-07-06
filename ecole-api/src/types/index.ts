import type { PrismaClient } from '@prisma/client';

/**
 * Prisma transaction client type — used by repositories to support transactions.
 * Pass as optional parameter to allow both standalone and transactional operations.
 */
export type PrismaTransaction = PrismaClient extends {
  $transaction<R>(fn: (prisma: infer T) => Promise<R>, ...args: never[]): unknown;
}
  ? T
  : never;

export interface PrismaDelegateClient {
  application: PrismaClient['application'];
  category: PrismaClient['category'];
  categoryTranslation: PrismaClient['categoryTranslation'];
  contactMessage: PrismaClient['contactMessage'];
  course: PrismaClient['course'];
  courseTranslation: PrismaClient['courseTranslation'];
  enrollment: PrismaClient['enrollment'];
  group: PrismaClient['group'];
  refreshToken: PrismaClient['refreshToken'];
  session: PrismaClient['session'];
  trainer: PrismaClient['trainer'];
  trainerTranslation: PrismaClient['trainerTranslation'];
  user: PrismaClient['user'];
}

export function toPrismaDelegateClient(
  client: PrismaClient | PrismaTransaction,
): PrismaDelegateClient {
  return client as PrismaDelegateClient;
}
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

/**
 * JWT payload decoded by @fastify/jwt.
 */
export interface JwtDecodedPayload extends JwtPayload {
  id: string;
}
