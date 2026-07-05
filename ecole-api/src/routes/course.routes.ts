import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { CourseController } from '../controllers/course.controller.js';
import { CourseService } from '../services/course.service.js';
import { CourseRepository } from '../repositories/course.repository.js';
import {
  createCourseSchema,
  updateCourseSchema,
  courseFiltersSchema,
} from '../schemas/course.schema.js';
import * as z from 'zod';
import { SUPPORTED_LOCALES } from '../config/validation.js';

export async function courseRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new CourseRepository(fastify.prisma);
  const service = new CourseService(repo);
  const controller = new CourseController(service);

  const f = fastify.withTypeProvider<ZodTypeProvider>();

  // GET / — list courses (public)
  f.get(
    '/',
    {
      schema: {
        tags: ['Courses'],
        summary: 'List courses with filtering and pagination',
        querystring: courseFiltersSchema,
      },
    },
    controller.list,
  );

  // GET /slug/:slug — get course by slug (public, SEO-friendly URL)
  f.get(
    '/slug/:slug',
    {
      schema: {
        tags: ['Courses'],
        summary: 'Get a course by slug (for public pages)',
        params: z.object({ slug: z.string().min(1) }),
        querystring: z.object({
          locale: z.enum(SUPPORTED_LOCALES).default('fr'),
        }),
      },
    },
    controller.getBySlug,
  );

  // GET /:id — get course by ID (admin use)
  f.get(
    '/:id',
    {
      schema: {
        tags: ['Courses'],
        summary: 'Get a course by ID',
        params: z.object({ id: z.string().cuid() }),
        querystring: z.object({
          locale: z.enum(SUPPORTED_LOCALES).optional(),
        }),
      },
    },
    controller.getById,
  );

  // POST / — create course (admin only)
  f.post(
    '/',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Courses'],
        summary: 'Create a new course',
        security: [{ BearerAuth: [] }],
        body: createCourseSchema,
      },
    },
    controller.create,
  );

  // PATCH /:id — update course (admin only)
  f.patch(
    '/:id',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Courses'],
        summary: 'Update a course',
        security: [{ BearerAuth: [] }],
        params: z.object({ id: z.string().cuid() }),
        body: updateCourseSchema,
      },
    },
    controller.update,
  );

  // DELETE /:id — soft-delete course (admin only)
  f.delete(
    '/:id',
    {
      preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
      schema: {
        tags: ['Courses'],
        summary: 'Delete a course (soft delete)',
        security: [{ BearerAuth: [] }],
        params: z.object({ id: z.string().cuid() }),
      },
    },
    controller.delete,
  );
}
