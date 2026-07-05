import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { ContactController } from '../controllers/contact.controller.js';
import { ContactService } from '../services/contact.service.js';
import { ContactRepository } from '../repositories/contact.repository.js';
import {
  submitContactSchema,
  contactFiltersSchema,
  markReadSchema,
} from '../schemas/contact.schema.js';
import * as z from 'zod';

export async function contactRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new ContactRepository(fastify.prisma);
  const service = new ContactService(repo, fastify.log);
  const controller = new ContactController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  // POST / — submit contact message (public, rate-limited)
  f.post('/', {
    config: { rateLimit: { max: 5, timeWindow: '1 hour' } },
    schema: {
      tags: ['Contact'],
      summary: 'Submit a contact message (public)',
      body: submitContactSchema,
    },
  }, controller.submit);

  // GET / — list contact messages (admin only)
  f.get('/', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Contact'],
      summary: 'List contact messages',
      security: [{ BearerAuth: [] }],
      querystring: contactFiltersSchema,
    },
  }, controller.list);

  // GET /:id — get contact message (admin only)
  f.get('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Contact'],
      summary: 'Get a contact message',
      security: [{ BearerAuth: [] }],
      params: z.object({ id: z.string().cuid() }),
    },
  }, controller.getById);

  // PATCH /:id/read — mark as read/unread (admin only)
  f.patch('/:id/read', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Contact'],
      summary: 'Mark a contact message as read or unread',
      security: [{ BearerAuth: [] }],
      params: z.object({ id: z.string().cuid() }),
      body: markReadSchema,
    },
  }, controller.markRead);

  // DELETE /:id — delete contact message (admin only)
  f.delete('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
    schema: {
      tags: ['Contact'],
      summary: 'Delete a contact message',
      security: [{ BearerAuth: [] }],
      params: z.object({ id: z.string().cuid() }),
    },
  }, controller.delete);
}
