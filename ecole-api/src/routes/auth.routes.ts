import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { AuthController } from '../controllers/auth.controller.js';
import { AuthService } from '../services/auth.service.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { loginSchema, refreshTokenSchema } from '../schemas/auth.schema.js';

/**
 * Auth routes plugin.
 * Base prefix: /api/v1/auth
 *
 * POST /login      — authenticate and receive tokens
 * POST /refresh    — rotate refresh token
 * POST /logout     — revoke refresh token
 * GET  /me         — get authenticated user profile
 */
export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new AuthRepository(fastify.prisma);
  const service = new AuthService(repo, fastify);
  const controller = new AuthController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  // POST /login — strict rate limit to prevent brute force
  f.post(
    '/login',
    {
      config: {
        rateLimit: {
          max: 10,
          timeWindow: '15 minutes',
        },
      },
      schema: {
        tags: ['Auth'],
        summary: 'Login with email and password',
        body: loginSchema,
      },
    },
    controller.login,
  );

  // POST /refresh — rotate refresh token
  f.post(
    '/refresh',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Refresh access token using a refresh token',
        body: refreshTokenSchema,
      },
    },
    controller.refresh,
  );

  // POST /logout — revoke refresh token
  f.post(
    '/logout',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Revoke refresh token and log out',
        body: refreshTokenSchema,
      },
    },
    controller.logout,
  );

  // GET /me — get current authenticated user
  f.get(
    '/me',
    {
      preHandler: [fastify.authenticate],
      schema: {
        tags: ['Auth'],
        summary: 'Get authenticated user profile',
        security: [{ BearerAuth: [] }],
      },
    },
    controller.me,
  );
}
