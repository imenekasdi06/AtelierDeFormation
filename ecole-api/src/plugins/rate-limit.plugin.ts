import fp from 'fastify-plugin';
import fastifyRateLimit from '@fastify/rate-limit';
import type { FastifyInstance } from 'fastify';
import { env } from '../config/env.js';

/**
 * Registers global rate limiting.
 * Per-route overrides are applied in the route definitions.
 *
 * Shared hosting: keep limits conservative to avoid overloading the server.
 */
export const rateLimitPlugin = fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyRateLimit, {
    global: true,
    max: 200,
    timeWindow: '1 minute',
    // In production, use IP-based rate limiting
    keyGenerator: (request) => request.ip,
    errorResponseBuilder: (_request, context) => ({
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: `Rate limit exceeded. Try again in ${Math.ceil((context as { ttl: number }).ttl / 1000)} seconds.`,
      },
    }),
    addHeaders: {
      'x-ratelimit-limit': true,
      'x-ratelimit-remaining': true,
      'x-ratelimit-reset': true,
      'retry-after': true,
    },
    // Disable in test environment
    skip: () => env.IS_TEST,
  });
});
