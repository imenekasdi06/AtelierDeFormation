import fp from 'fastify-plugin';
import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';
import { UPLOAD } from '../config/validation.js';

/**
 * Registers multipart/form-data parsing for file upload routes.
 * The file-size limit is a hard ceiling shared by all upload routes;
 * per-route validation still checks the specific constraint that applies.
 */
export const multipartPlugin = fp(async (fastify: FastifyInstance) => {
  await fastify.register(multipart, {
    limits: {
      fileSize: UPLOAD.TRAINER_PHOTO.MAX_SIZE_BYTES,
      files: 1,
    },
  });
});
