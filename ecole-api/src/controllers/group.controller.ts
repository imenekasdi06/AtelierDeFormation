import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { GroupService } from '../services/group.service.js';
import type { CreateGroupDto, UpdateGroupDto, GroupFilters, EnrollStudentDto } from '../schemas/group.schema.js';

export class GroupController {
  constructor(private readonly groupService: GroupService) {}

  list = async (request: FastifyRequest<{ Querystring: GroupFilters }>, reply: FastifyReply) => {
    const result = await this.groupService.findAll(request.query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const group = await this.groupService.findById(request.params.id);
    return reply.send(ApiResponse.success(group));
  };

  create = async (request: FastifyRequest<{ Body: CreateGroupDto }>, reply: FastifyReply) => {
    const group = await this.groupService.create(request.body);
    return reply.status(201).send(ApiResponse.created(group));
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateGroupDto }>,
    reply: FastifyReply,
  ) => {
    const group = await this.groupService.update(request.params.id, request.body);
    return reply.send(ApiResponse.success(group));
  };

  delete = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    await this.groupService.delete(request.params.id);
    return reply.status(204).send();
  };

  enroll = async (
    request: FastifyRequest<{ Params: { id: string }; Body: EnrollStudentDto }>,
    reply: FastifyReply,
  ) => {
    const enrollment = await this.groupService.enrollStudent(request.params.id, request.body);
    return reply.status(201).send(ApiResponse.created(enrollment));
  };
}
