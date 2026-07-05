import fp from 'fastify-plugin';
import fastifyCors from '@fastify/cors';
import type { FastifyInstance } from 'fastify';
import { env } from '../config/env.js';

/**
 * Configures CORS.
 * Only allows requests from the configured ALLOWED_ORIGINS.
 * Credentials (cookies) are enabled for cookie-based auth.
 *
 * NEVER use origin: true or origin: '*' in production.
 */
export const corsPlugin = fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyCors, {
    origin: (origin, callback) => {
      // Allow requests with no origin (server-to-server, curl in dev)
      if (!origin) {
        callback(null, true);
        return;
      }
      if (env.ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: Origin '${origin}' is not allowed`), false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 86400, // 24 hours
  });
});
