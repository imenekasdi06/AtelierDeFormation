import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GroupController } from '../controllers/group.controller.js';
import { GroupService } from '../services/group.service.js';
import { GroupRepository } from '../repositories/group.repository.js';
import { SessionRepository } from '../repositories/session.repository.js';
import { ApplicationRepository } from '../repositories/application.repository.js';
import {
  createGroupSchema,
  updateGroupSchema,
  groupFiltersSchema,
  enrollStudentSchema,
} from '../schemas/group.schema.js';
import * as z from 'zod';

export async function groupRoutes(fastify: FastifyInstance): Promise<void> {
  const groupRepo = new GroupRepository(fastify.prisma);
  const sessionRepo = new SessionRepository(fastify.prisma);
  const applicationRepo = new ApplicationRepository(fastify.prisma);
  const service = new GroupService(groupRepo, sessionRepo, applicationRepo, fastify.prisma);
  const controller = new GroupController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  f.get('/', {
    preHandler: [fastify.authenticate],
    schema: { tags: ['Groups'], summary: 'List groups', security: [{ BearerAuth: [] }], querystring: groupFiltersSchema },
  }, controller.list);

  f.get('/:id', {
    preHandler: [fastify.authenticate],
    schema: { tags: ['Groups'], summary: 'Get a group by ID', security: [{ BearerAuth: [] }], params: z.object({ id: z.string().cuid() }) },
  }, controller.getById);

  f.post('/', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: { tags: ['Groups'], summary: 'Create a group', security: [{ BearerAuth: [] }], body: createGroupSchema },
  }, controller.create);

  f.patch('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: { tags: ['Groups'], summary: 'Update a group', security: [{ BearerAuth: [] }], params: z.object({ id: z.string().cuid() }), body: updateGroupSchema },
  }, controller.update);

  f.delete('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: { tags: ['Groups'], summary: 'Delete a group', security: [{ BearerAuth: [] }], params: z.object({ id: z.string().cuid() }) },
  }, controller.delete);

  // POST /:id/enroll — enroll an accepted application into this group
  f.post('/:id/enroll', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Groups'],
      summary: 'Enroll an accepted application into this group',
      security: [{ BearerAuth: [] }],
      params: z.object({ id: z.string().cuid() }),
      body: enrollStudentSchema,
    },
  }, controller.enroll);
}
