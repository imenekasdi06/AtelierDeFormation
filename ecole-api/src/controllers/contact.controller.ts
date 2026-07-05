import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { ContactService } from '../services/contact.service.js';
import type { SubmitContactDto, ContactFilters, MarkReadDto } from '../schemas/contact.schema.js';

export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  list = async (request: FastifyRequest<{ Querystring: ContactFilters }>, reply: FastifyReply) => {
    const result = await this.contactService.findAll(request.query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const message = await this.contactService.findById(request.params.id);
    return reply.send(ApiResponse.success(message));
  };

  submit = async (request: FastifyRequest<{ Body: SubmitContactDto }>, reply: FastifyReply) => {
    const message = await this.contactService.submit(request.body);
    return reply.status(201).send(ApiResponse.created(message));
  };

  markRead = async (
    request: FastifyRequest<{ Params: { id: string }; Body: MarkReadDto }>,
    reply: FastifyReply,
  ) => {
    const message = await this.contactService.markRead(request.params.id, request.body);
    return reply.send(ApiResponse.success(message));
  };

  delete = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    await this.contactService.delete(request.params.id);
    return reply.status(204).send();
  };
}
