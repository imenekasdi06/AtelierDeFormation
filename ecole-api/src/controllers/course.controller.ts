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

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as CourseFilters;
    const result = await this.courseService.findAll(query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const query = request.query as { locale?: string };
    const course = await this.courseService.findById(params.id, query.locale);
    return reply.send(ApiResponse.success(course));
  };

  getBySlug = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { slug: string };
    const query = request.query as { locale?: string };
    const course = await this.courseService.findBySlug(params.slug, query.locale);
    return reply.send(ApiResponse.success(course));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as CreateCourseDto;
    const course = await this.courseService.create(body);
    return reply.status(201).send(ApiResponse.created(course));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as UpdateCourseDto;
    const course = await this.courseService.update(params.id, body);
    return reply.send(ApiResponse.success(course));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    await this.courseService.delete(params.id);
    return reply.status(204).send();
  };
}
