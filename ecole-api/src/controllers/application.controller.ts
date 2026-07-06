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

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as ApplicationFilters;
    const result = await this.applicationService.findAll(query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const application = await this.applicationService.findById(params.id);
    return reply.send(ApiResponse.success(application));
  };

  submit = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as SubmitApplicationDto;
    const application = await this.applicationService.submit(body);
    return reply.status(201).send(ApiResponse.created(application));
  };

  updateStatus = async (
    request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    const params = request.params as { id: string };
    const body = request.body as UpdateApplicationStatusDto;
    const updated = await this.applicationService.updateStatus(params.id, body);
    return reply.send(ApiResponse.success(updated));
  };
}
