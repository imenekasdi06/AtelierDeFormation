import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { CourseService } from '../services/course.service.js';
import type {
  CreateCourseDto,
  UpdateCourseDto,
  CourseFilters,
} from '../schemas/course.schema.js';

export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  list = async (
    request: FastifyRequest<{ Querystring: CourseFilters }>,
    reply: FastifyReply,
  ) => {
    const result = await this.courseService.findAll(request.query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (
    request: FastifyRequest<{ Params: { id: string }; Querystring: { locale?: string } }>,
    reply: FastifyReply,
  ) => {
    const course = await this.courseService.findById(request.params.id, request.query.locale);
    return reply.send(ApiResponse.success(course));
  };

  getBySlug = async (
    request: FastifyRequest<{ Params: { slug: string }; Querystring: { locale?: string } }>,
    reply: FastifyReply,
  ) => {
    const course = await this.courseService.findBySlug(request.params.slug, request.query.locale);
    return reply.send(ApiResponse.success(course));
  };

  create = async (
    request: FastifyRequest<{ Body: CreateCourseDto }>,
    reply: FastifyReply,
  ) => {
    const course = await this.courseService.create(request.body);
    return reply.status(201).send(ApiResponse.created(course));
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateCourseDto }>,
    reply: FastifyReply,
  ) => {
    const course = await this.courseService.update(request.params.id, request.body);
    return reply.send(ApiResponse.success(course));
  };

  delete = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    await this.courseService.delete(request.params.id);
    return reply.status(204).send();
  };
}
