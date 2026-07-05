/**
 * Server entry point.
 * Loads environment, builds the Fastify app, and starts listening.
 *
 * Shared hosting: always use process.env.PORT and HOST='0.0.0.0'
 * Phusion Passenger passes the port via environment.
 */

// Load .env file (only in non-production; in production, set vars in hosting panel)
if (process.env.NODE_ENV !== 'production') {
  const { default: dotenv } = await import('dotenv');
  dotenv.config();
}

import { buildApp } from './app.js';
import { env } from './config/env.js';

const fastify = await buildApp();

try {
  await fastify.listen({ port: env.PORT, host: env.HOST });
  fastify.log.info(`Server listening on ${env.HOST}:${env.PORT} [${env.NODE_ENV}]`);
} catch (err) {
  fastify.log.error({ err }, 'Failed to start server');
  process.exit(1);
}

// ─── Graceful shutdown ───────────────────────────────────────

const shutdown = async (signal: string) => {
  fastify.log.info(`Received ${signal}, shutting down gracefully...`);
  try {
    await fastify.close();
    fastify.log.info('Server closed cleanly');
    process.exit(0);
  } catch (err) {
    fastify.log.error({ err }, 'Error during shutdown');
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  fastify.log.error({ reason }, 'Unhandled promise rejection');
});

process.on('uncaughtException', (error) => {
  fastify.log.error({ err: error }, 'Uncaught exception — shutting down');
  process.exit(1);
});
