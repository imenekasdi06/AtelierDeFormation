import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { SessionService } from '../services/session.service.js';
import type {
  CreateSessionDto,
  UpdateSessionDto,
  SessionFilters,
} from '../schemas/session.schema.js';

export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  list = async (
    request: FastifyRequest<{ Querystring: SessionFilters }>,
    reply: FastifyReply,
  ) => {
    const result = await this.sessionService.findAll(request.query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const session = await this.sessionService.findById(request.params.id);
    return reply.send(ApiResponse.success(session));
  };

  create = async (
    request: FastifyRequest<{ Body: CreateSessionDto }>,
    reply: FastifyReply,
  ) => {
    const session = await this.sessionService.create(request.body);
    return reply.status(201).send(ApiResponse.created(session));
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateSessionDto }>,
    reply: FastifyReply,
  ) => {
    const session = await this.sessionService.update(request.params.id, request.body);
    return reply.send(ApiResponse.success(session));
  };

  delete = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    await this.sessionService.delete(request.params.id);
    return reply.status(204).send();
  };
}
