import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { ContactService } from '../services/contact.service.js';
import type { SubmitContactDto, ContactFilters, MarkReadDto } from '../schemas/contact.schema.js';

export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as ContactFilters;
    const result = await this.contactService.findAll(query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const message = await this.contactService.findById(params.id);
    return reply.send(ApiResponse.success(message));
  };

  submit = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as SubmitContactDto;
    const message = await this.contactService.submit(body);
    return reply.status(201).send(ApiResponse.created(message));
  };

  markRead = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as MarkReadDto;
    const message = await this.contactService.markRead(params.id, body);
    return reply.send(ApiResponse.success(message));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    await this.contactService.delete(params.id);
    return reply.status(204).send();
  };
}
