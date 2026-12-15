import Fastify from 'fastify';
import { z } from 'zod';
import { env } from './config/env.js';
import { createLoggerConfig } from './config/logger.js';

// ─── Plugins ──────────────────────────────────────────────────
import { prismaPlugin } from './plugins/prisma.plugin.js';
import { corsPlugin } from './plugins/cors.plugin.js';
import { helmetPlugin } from './plugins/helmet.plugin.js';
import { rateLimitPlugin } from './plugins/rate-limit.plugin.js';
import { swaggerPlugin } from './plugins/swagger.plugin.js';
import { authPlugin } from './plugins/auth.plugin.js';
import { zodTypeProviderPlugin } from './plugins/zod-type-provider.plugin.js';
import { registerErrorHandler } from './plugins/error-handler.plugin.js';
import { multipartPlugin } from './plugins/multipart.plugin.js';
import { staticPlugin } from './plugins/static.plugin.js';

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
    logger: createLoggerConfig(),
    genReqId: () => crypto.randomUUID(),
    trustProxy: true, // Required behind shared hosting reverse proxy
  });

  // Root endpoint — hello message
  fastify.get('/', async (_request, reply) => {
    return reply.send({
      success: true,
      data: {
        name: 'Lady Academy API',
        version: '1.0.0',
        description: 'Women training academy management platform API',
        documentation: `${env.API_URL}/documentation`,
        baseUrl: `${env.API_URL}/api/v1`,
      },
    });
  });

  // Health check endpoint
  fastify.get(
    '/health',
    {
      schema: {
        response: {
          200: z.object({
            status: z.string(),
            timestamp: z.string(),
            environment: z.string(),
          }),
        },
      },
    },
    async (_request, reply) => {
      return reply.send({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: env.NODE_ENV,
      });
    }
  );

  // ── 2. Core plugins ─────────────────────────────────────────
  await fastify.register(zodTypeProviderPlugin);
  await fastify.register(prismaPlugin);
  await fastify.register(multipartPlugin);
  await fastify.register(staticPlugin);

  // ── 3. Security plugins ──────────────────────────────────────
  await fastify.register(corsPlugin);
  await fastify.register(helmetPlugin);
  await fastify.register(rateLimitPlugin);

  // ── 4. Auth plugin ───────────────────────────────────────────
  await fastify.register(authPlugin);

  // ── 5. Documentation (dev/staging only) ─────────────────────
  await fastify.register(swaggerPlugin);

  // ── 6. Global error handler ──────────────────────────────────
  registerErrorHandler(fastify);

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
