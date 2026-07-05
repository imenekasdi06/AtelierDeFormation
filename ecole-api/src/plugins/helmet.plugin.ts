import fp from 'fastify-plugin';
import fastifyHelmet from '@fastify/helmet';
import type { FastifyInstance } from 'fastify';
import { env } from '../config/env.js';

/**
 * Registers security headers via @fastify/helmet.
 * Configured with a Content Security Policy suitable for the API.
 */
export const helmetPlugin = fp(async (fastify: FastifyInstance) => {
  await fastify.register(fastifyHelmet, {
    // CSP for API — restrict sources strictly
    contentSecurityPolicy: env.IS_PRODUCTION
      ? {
          directives: {
            defaultSrc: ["'none'"],
            scriptSrc: ["'none'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
          },
        }
      : false, // Disable CSP in dev (Swagger UI needs it off)
    crossOriginEmbedderPolicy: env.IS_PRODUCTION,
    crossOriginOpenerPolicy: env.IS_PRODUCTION ? { policy: 'same-origin' } : false,
    crossOriginResourcePolicy: env.IS_PRODUCTION ? { policy: 'same-site' } : false,
    dnsPrefetchControl: { allow: false },
    frameguard: { action: 'deny' },
    hsts: env.IS_PRODUCTION
      ? { maxAge: 31536000, includeSubDomains: true }
      : false,
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xssFilter: true,
  });
});
