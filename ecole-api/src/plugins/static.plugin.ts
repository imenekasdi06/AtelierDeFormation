import fp from 'fastify-plugin';
import fastifyStatic from '@fastify/static';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
export const uploadsDir = path.resolve(currentDir, '../../uploads');

/**
 * Serves uploaded files (trainer photos, etc.) read-only under /uploads/.
 * The uploads/ directory lives outside src/ per SH-04 (designated writable directory).
 */
export const staticPlugin = fp(async (fastify: FastifyInstance) => {
  mkdirSync(uploadsDir, { recursive: true });

  await fastify.register(fastifyStatic, {
    root: uploadsDir,
    prefix: '/uploads/',
    decorateReply: false,
  });
});
