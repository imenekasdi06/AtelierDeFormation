import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { CategoryController } from '../controllers/category.controller.js';
import { CategoryService } from '../services/category.service.js';
import { CategoryRepository } from '../repositories/category.repository.js';
import {
  createCategorySchema,
  updateCategorySchema,
  categoryFiltersSchema,
} from '../schemas/category.schema.js';
import * as z from 'zod';

export async function categoryRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new CategoryRepository(fastify.prisma);
  const service = new CategoryService(repo);
  const controller = new CategoryController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  // GET / — list categories (public)
  f.get(
    '/',
    {
      schema: {
        tags: ['Categories'],
        summary: 'List all categories',
        querystring: categoryFiltersSchema,
      },
    },
    controller.list,
  );

  // GET /:id — get category by ID (public)
  f.get(
    '/:id',
    {
      schema: {
        tags: ['Categories'],
        summary: 'Get a category by ID',
        params: z.object({ id: z.string().cuid() }),
      },
    },
    controller.getById,
  );

  // POST / — create category (admin only)
  f.post(
    '/',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Categories'],
        summary: 'Create a new category',
        security: [{ BearerAuth: [] }],
        body: createCategorySchema,
      },
    },
    controller.create,
  );

  // PATCH /:id — update category (admin only)
  f.patch(
    '/:id',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Categories'],
        summary: 'Update a category',
        security: [{ BearerAuth: [] }],
        params: z.object({ id: z.string().cuid() }),
        body: updateCategorySchema,
      },
    },
    controller.update,
  );

  // DELETE /:id — soft-delete category (admin only)
  f.delete(
    '/:id',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Categories'],
        summary: 'Delete a category (soft delete)',
        security: [{ BearerAuth: [] }],
        params: z.object({ id: z.string().cuid() }),
      },
    },
    controller.delete,
  );
}
