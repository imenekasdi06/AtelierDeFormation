import Fastify from 'fastify';
import { env } from './config/env.js';

// ─── Plugins ──────────────────────────────────────────────────
import { prismaPlugin } from './plugins/prisma.plugin.js';
import { corsPlugin } from './plugins/cors.plugin.js';
import { helmetPlugin } from './plugins/helmet.plugin.js';
import { rateLimitPlugin } from './plugins/rate-limit.plugin.js';
import { swaggerPlugin } from './plugins/swagger.plugin.js';
import { authPlugin } from './plugins/auth.plugin.js';
import { zodTypeProviderPlugin } from './plugins/zod-type-provider.plugin.js';
import { registerErrorHandler } from './plugins/error-handler.plugin.js';

// ─── Routes ──────────────────────────────────────────────────
import { authRoutes } from './routes/auth.routes.js';
import { categoryRoutes } from './routes/category.routes.js';
import { courseRoutes } from './routes/course.routes.js';
import { sessionRoutes } from './routes/session.routes.js';
import { groupRoutes } from './routes/group.routes.js';
import { trainerRoutes } from './routes/trainer.routes.js';
import { applicationRoutes } from './routes/application.routes.js';
import { contactRoutes } from './routes/contact.routes.js';

/**
 * Builds and configures the Fastify application instance.
 * Returns the configured app without starting the server — allows testing.
 */
export async function buildApp() {
  const fastify = Fastify({
    logger:
      env.IS_PRODUCTION
        ? {
            level: env.LOG_LEVEL,
            // In production, output plain JSON
          }
        : {
            level: env.LOG_LEVEL,
            transport: {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'HH:MM:ss',
                ignore: 'pid,hostname',
              },
            },
          },
    genReqId: () => crypto.randomUUID(),
    trustProxy: true, // Required behind shared hosting reverse proxy
  });

  // ── 1. Core plugins ─────────────────────────────────────────
  await fastify.register(zodTypeProviderPlugin);
  await fastify.register(prismaPlugin);

  // ── 2. Security plugins ──────────────────────────────────────
  await fastify.register(corsPlugin);
  await fastify.register(helmetPlugin);
  await fastify.register(rateLimitPlugin);

  // ── 3. Auth plugin ───────────────────────────────────────────
  await fastify.register(authPlugin);

  // ── 4. Documentation (dev/staging only) ─────────────────────
  await fastify.register(swaggerPlugin);

  // ── 5. Global error handler ──────────────────────────────────
  registerErrorHandler(fastify);

  // ── 6. Health check ──────────────────────────────────────────
  fastify.get('/health', {
    schema: {
      tags: ['Health'],
      summary: 'API health check',
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'string' },
            environment: { type: 'string' },
          },
        },
      },
    },
  }, async (_request, reply) => {
    return reply.send({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
    });
  });

  // ── 7. API Routes ────────────────────────────────────────────
  const API_PREFIX = '/api/v1';

  await fastify.register(authRoutes, { prefix: `${API_PREFIX}/auth` });
  await fastify.register(categoryRoutes, { prefix: `${API_PREFIX}/categories` });
  await fastify.register(courseRoutes, { prefix: `${API_PREFIX}/courses` });
  await fastify.register(sessionRoutes, { prefix: `${API_PREFIX}/sessions` });
  await fastify.register(groupRoutes, { prefix: `${API_PREFIX}/groups` });
  await fastify.register(trainerRoutes, { prefix: `${API_PREFIX}/trainers` });
  await fastify.register(applicationRoutes, { prefix: `${API_PREFIX}/applications` });
  await fastify.register(contactRoutes, { prefix: `${API_PREFIX}/contact` });

  // ── 8. 404 handler ───────────────────────────────────────────
  fastify.setNotFoundHandler((_request, reply) => {
    return reply.status(404).send({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'The requested resource was not found.',
      },
    });
  });

  return fastify;
}
