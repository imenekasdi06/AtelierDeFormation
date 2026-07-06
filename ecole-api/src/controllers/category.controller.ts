import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { CategoryService } from '../services/category.service.js';
import type {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryFilters,
} from '../schemas/category.schema.js';

export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as CategoryFilters;
    const result = await this.categoryService.findAll(query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const category = await this.categoryService.findById(params.id);
    return reply.send(ApiResponse.success(category));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as CreateCategoryDto;
    const category = await this.categoryService.create(body);
    return reply.status(201).send(ApiResponse.created(category));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as UpdateCategoryDto;
    const category = await this.categoryService.update(params.id, body);
    return reply.send(ApiResponse.success(category));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    await this.categoryService.delete(params.id);
    return reply.status(204).send();
  };
}
