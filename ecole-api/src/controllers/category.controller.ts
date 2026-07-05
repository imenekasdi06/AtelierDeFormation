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

  list = async (
    request: FastifyRequest<{ Querystring: CategoryFilters }>,
    reply: FastifyReply,
  ) => {
    const result = await this.categoryService.findAll(request.query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const category = await this.categoryService.findById(request.params.id);
    return reply.send(ApiResponse.success(category));
  };

  create = async (
    request: FastifyRequest<{ Body: CreateCategoryDto }>,
    reply: FastifyReply,
  ) => {
    const category = await this.categoryService.create(request.body);
    return reply.status(201).send(ApiResponse.created(category));
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateCategoryDto }>,
    reply: FastifyReply,
  ) => {
    const category = await this.categoryService.update(request.params.id, request.body);
    return reply.send(ApiResponse.success(category));
  };

  delete = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    await this.categoryService.delete(request.params.id);
    return reply.status(204).send();
  };
}
