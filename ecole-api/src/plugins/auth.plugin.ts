import fp from 'fastify-plugin';
import fastifyJwt from '@fastify/jwt';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';
import type { JwtPayload, AuthUser } from '../types/index.js';

/**
 * Registers JWT authentication.
 * Decorates the Fastify instance with:
 *  - `fastify.authenticate` — verifies the JWT and populates request.user
 *  - `fastify.requireRole(...roles)` — returns a preHandler that checks the user's role
 */
export const authPlugin = fp(async (fastify: FastifyInstance) => {
  // Register @fastify/jwt
  await fastify.register(fastifyJwt, {
    secret: env.JWT_SECRET,
    sign: {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    },
    verify: {
      extractToken: (request) => {
        // Support both Bearer header and cookie
        const authHeader = request.headers.authorization;
        if (authHeader?.startsWith('Bearer ')) {
          return authHeader.slice(7);
        }
        return undefined;
      },
    },
  });

  /**
   * Verifies the JWT and attaches the decoded user to request.user.
   * Use as a preHandler on protected routes.
   */
  fastify.decorate('authenticate', async (request: FastifyRequest, _reply: FastifyReply) => {
    try {
      await request.jwtVerify();
      const payload = request.user as JwtPayload;

      // Attach normalized user to request
      (request as FastifyRequest & { user: AuthUser }).user = {
        id: payload.sub,
        role: payload.role,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Token verification failed';

      if (message.includes('expired')) {
        throw new AppError('TOKEN_EXPIRED');
      }
      throw new AppError('TOKEN_INVALID');
    }
  });

  /**
   * Returns a preHandler that allows only users with one of the specified roles.
   * Must be used after `fastify.authenticate`.
   */
  fastify.decorate(
    'requireRole',
    (...roles: Array<'ADMIN' | 'TRAINER'>) =>
      async (request: FastifyRequest, _reply: FastifyReply) => {
        const user = (request as FastifyRequest & { user: AuthUser }).user;
        if (!user || !roles.includes(user.role)) {
          throw new AppError('FORBIDDEN');
        }
      },
  );
});
