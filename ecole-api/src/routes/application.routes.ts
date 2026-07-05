import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { ApplicationController } from '../controllers/application.controller.js';
import { ApplicationService } from '../services/application.service.js';
import { ApplicationRepository } from '../repositories/application.repository.js';
import { CourseRepository } from '../repositories/course.repository.js';
import {
  submitApplicationSchema,
  updateApplicationStatusSchema,
  applicationFiltersSchema,
} from '../schemas/application.schema.js';
import * as z from 'zod';

export async function applicationRoutes(fastify: FastifyInstance): Promise<void> {
  const applicationRepo = new ApplicationRepository(fastify.prisma);
  const courseRepo = new CourseRepository(fastify.prisma);
  const service = new ApplicationService(applicationRepo, courseRepo, fastify.log);
  const controller = new ApplicationController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  // POST / — submit application (public, rate-limited)
  f.post('/', {
    config: {
      rateLimit: { max: 3, timeWindow: '1 hour' },
    },
    schema: {
      tags: ['Applications'],
      summary: 'Submit an enrollment application (public)',
      body: submitApplicationSchema,
    },
  }, controller.submit);

  // GET / — list applications (admin only)
  f.get('/', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Applications'],
      summary: 'List all applications',
      security: [{ BearerAuth: [] }],
      querystring: applicationFiltersSchema,
    },
  }, controller.list);

  // GET /:id — get application detail (admin only)
  f.get('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Applications'],
      summary: 'Get application detail',
      security: [{ BearerAuth: [] }],
      params: z.object({ id: z.string().cuid() }),
    },
  }, controller.getById);

  // PATCH /:id/status — update application status (admin only)
  f.patch('/:id/status', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Applications'],
      summary: 'Update application status (follows strict state machine)',
      security: [{ BearerAuth: [] }],
      params: z.object({ id: z.string().cuid() }),
      body: updateApplicationStatusSchema,
    },
  }, controller.updateStatus);
}
