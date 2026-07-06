import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { TrainerController } from '../controllers/trainer.controller.js';
import { TrainerService } from '../services/trainer.service.js';
import { TrainerRepository } from '../repositories/trainer.repository.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { createTrainerSchema, updateTrainerSchema, trainerFiltersSchema } from '../schemas/trainer.schema.js';
import * as z from 'zod';

export async function trainerRoutes(fastify: FastifyInstance): Promise<void> {
  const trainerRepo = new TrainerRepository(fastify.prisma);
  const authRepo = new AuthRepository(fastify.prisma);
  const service = new TrainerService(trainerRepo, authRepo, fastify.prisma);
  const controller = new TrainerController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  f.get('/', { schema: { tags: ['Trainers'], summary: 'List trainers', querystring: trainerFiltersSchema } }, controller.list);
  f.get('/:id', { schema: { tags: ['Trainers'], summary: 'Get a trainer', params: z.object({ id: z.string().cuid() }) } }, controller.getById);

  f.post('/', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: { tags: ['Trainers'], summary: 'Create a trainer profile', security: [{ BearerAuth: [] }], body: createTrainerSchema },
  }, controller.create);

  f.patch('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: { tags: ['Trainers'], summary: 'Update a trainer profile', security: [{ BearerAuth: [] }], params: z.object({ id: z.string().cuid() }), body: updateTrainerSchema },
  }, controller.update);

  f.delete('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: { tags: ['Trainers'], summary: 'Delete a trainer profile', security: [{ BearerAuth: [] }], params: z.object({ id: z.string().cuid() }) },
  }, controller.delete);

  // POST /:id/photo — upload trainer profile photo (admin only, multipart/form-data)
  f.post('/:id/photo', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Trainers'],
      summary: 'Upload a trainer profile photo',
      security: [{ BearerAuth: [] }],
      params: z.object({ id: z.string().cuid() }),
      consumes: ['multipart/form-data'],
    },
  }, controller.uploadPhoto);
}
