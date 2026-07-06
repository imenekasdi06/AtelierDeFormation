import type { AuthUser, JwtPayload } from './index.js';

/**
 * Augments the FastifyRequest interface to include the authenticated user.
 * This is populated by the auth middleware after JWT verification.
 */
declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtPayload;
    user: AuthUser;
  }
}

declare module 'fastify' {
  interface FastifyRequest {
    user: AuthUser;
  }

  interface FastifyInstance {
    /**
     * Verifies the JWT token and attaches the user to request.user.
     * Throws UNAUTHORIZED if the token is missing or invalid.
     */
    authenticate: (request: import('fastify').FastifyRequest, reply: import('fastify').FastifyReply) => Promise<void>;

    /**
     * Creates a role-check preHandler that throws FORBIDDEN if the user's role is not included.
     */
    requireRole: (
      ...roles: Array<'ADMIN' | 'TRAINER'>
    ) => (request: import('fastify').FastifyRequest, reply: import('fastify').FastifyReply) => Promise<void>;
  }
}

export {};
