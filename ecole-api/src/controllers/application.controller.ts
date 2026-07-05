import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { ApplicationService } from '../services/application.service.js';
import type {
  SubmitApplicationDto,
  UpdateApplicationStatusDto,
  ApplicationFilters,
} from '../schemas/application.schema.js';

export class ApplicationController {
  constructor(private readonly applicationService: ApplicationService) {}

  list = async (request: FastifyRequest<{ Querystring: ApplicationFilters }>, reply: FastifyReply) => {
    const result = await this.applicationService.findAll(request.query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const application = await this.applicationService.findById(request.params.id);
    return reply.send(ApiResponse.success(application));
  };

  submit = async (request: FastifyRequest<{ Body: SubmitApplicationDto }>, reply: FastifyReply) => {
    const application = await this.applicationService.submit(request.body);
    return reply.status(201).send(ApiResponse.created(application));
  };

  updateStatus = async (
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateApplicationStatusDto }>,
    reply: FastifyReply,
  ) => {
    const updated = await this.applicationService.updateStatus(request.params.id, request.body);
    return reply.send(ApiResponse.success(updated));
  };
}
