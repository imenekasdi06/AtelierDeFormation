import fp from 'fastify-plugin';
import { PrismaClient } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import type { FastifyInstance } from 'fastify';

type PrismaClientInstance = PrismaClient;

type PrismaLogEvent = {
  message?: string;
  query?: string;
  duration?: number;
} & Partial<Prisma.LogEvent>;

// Declare the prisma decorator on FastifyInstance
declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClientInstance;
  }
}

/**
 * Registers the Prisma client as a Fastify decorator.
 * Ensures a single PrismaClient instance is shared across the application.
 * Automatically disconnects when the server closes.
 */
export const prismaPlugin = fp(async (fastify: FastifyInstance) => {
  const prisma = new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? [
            { emit: 'event', level: 'query' },
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ]
        : [
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ],
  });

  // Log Prisma warnings and errors through Fastify's Pino logger
  prisma.$on('warn', (e: PrismaLogEvent) => {
    const message = e.message ?? e.query ?? 'Prisma warning';
    fastify.log.warn({ prisma: true, message }, 'Prisma warning');
  });

  prisma.$on('error', (e: PrismaLogEvent) => {
    const message = e.message ?? e.query ?? 'Prisma error';
    fastify.log.error({ prisma: true, message }, 'Prisma error');
  });

  await prisma.$connect();
  fastify.log.info('Prisma connected to database');

  fastify.decorate('prisma', prisma);

  fastify.addHook('onClose', async () => {
    await prisma.$disconnect();
    fastify.log.info('Prisma disconnected from database');
  });
});
