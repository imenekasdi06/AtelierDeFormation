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

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as SessionFilters;
    const result = await this.sessionService.findAll(query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const session = await this.sessionService.findById(params.id);
    return reply.send(ApiResponse.success(session));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as CreateSessionDto;
    const session = await this.sessionService.create(body);
    return reply.status(201).send(ApiResponse.created(session));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as UpdateSessionDto;
    const session = await this.sessionService.update(params.id, body);
    return reply.send(ApiResponse.success(session));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    await this.sessionService.delete(params.id);
    return reply.status(204).send();
  };
}
