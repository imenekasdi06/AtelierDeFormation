import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { TrainerService } from '../services/trainer.service.js';
import type { CreateTrainerDto, UpdateTrainerDto, TrainerFilters } from '../schemas/trainer.schema.js';

export class TrainerController {
  constructor(private readonly trainerService: TrainerService) {}

  list = async (request: FastifyRequest<{ Querystring: TrainerFilters }>, reply: FastifyReply) => {
    const result = await this.trainerService.findAll(request.query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const trainer = await this.trainerService.findById(request.params.id);
    return reply.send(ApiResponse.success(trainer));
  };

  create = async (request: FastifyRequest<{ Body: CreateTrainerDto }>, reply: FastifyReply) => {
    const trainer = await this.trainerService.create(request.body);
    return reply.status(201).send(ApiResponse.created(trainer));
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateTrainerDto }>,
    reply: FastifyReply,
  ) => {
    const trainer = await this.trainerService.update(request.params.id, request.body);
    return reply.send(ApiResponse.success(trainer));
  };

  delete = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    await this.trainerService.delete(request.params.id);
    return reply.status(204).send();
  };
}
