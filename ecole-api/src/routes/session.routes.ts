import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { SessionController } from '../controllers/session.controller.js';
import { SessionService } from '../services/session.service.js';
import { SessionRepository } from '../repositories/session.repository.js';
import { CourseRepository } from '../repositories/course.repository.js';
import { TrainerRepository } from '../repositories/trainer.repository.js';
import {
  createSessionSchema,
  updateSessionSchema,
  sessionFiltersSchema,
} from '../schemas/session.schema.js';
import * as z from 'zod';

export async function sessionRoutes(fastify: FastifyInstance): Promise<void> {
  const sessionRepo = new SessionRepository(fastify.prisma);
  const courseRepo = new CourseRepository(fastify.prisma);
  const trainerRepo = new TrainerRepository(fastify.prisma);
  const service = new SessionService(sessionRepo, courseRepo, trainerRepo);
  const controller = new SessionController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  f.get(
    '/',
    {
      schema: {
        tags: ['Sessions'],
        summary: 'List sessions',
        querystring: sessionFiltersSchema,
      },
    },
    controller.list,
  );

  f.get(
    '/:id',
    {
      schema: {
        tags: ['Sessions'],
        summary: 'Get a session by ID',
        params: z.object({ id: z.string().cuid() }),
      },
    },
    controller.getById,
  );

  f.post(
    '/',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Sessions'],
        summary: 'Create a new session',
        security: [{ BearerAuth: [] }],
        body: createSessionSchema,
      },
    },
    controller.create,
  );

  f.patch(
    '/:id',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Sessions'],
        summary: 'Update a session',
        security: [{ BearerAuth: [] }],
        params: z.object({ id: z.string().cuid() }),
        body: updateSessionSchema,
      },
    },
    controller.update,
  );

  f.delete(
    '/:id',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Sessions'],
        summary: 'Delete a session',
        security: [{ BearerAuth: [] }],
        params: z.object({ id: z.string().cuid() }),
      },
    },
    controller.delete,
  );
}
