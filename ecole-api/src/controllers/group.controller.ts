import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import type { GroupService } from '../services/group.service.js';
import type { CreateGroupDto, UpdateGroupDto, GroupFilters, EnrollStudentDto } from '../schemas/group.schema.js';

export class GroupController {
  constructor(private readonly groupService: GroupService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as GroupFilters;
    const result = await this.groupService.findAll(query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const group = await this.groupService.findById(params.id);
    return reply.send(ApiResponse.success(group));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as CreateGroupDto;
    const group = await this.groupService.create(body);
    return reply.status(201).send(ApiResponse.created(group));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as UpdateGroupDto;
    const group = await this.groupService.update(params.id, body);
    return reply.send(ApiResponse.success(group));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    await this.groupService.delete(params.id);
    return reply.status(204).send();
  };

  enroll = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as EnrollStudentDto;
    const enrollment = await this.groupService.enrollStudent(params.id, body);
    return reply.status(201).send(ApiResponse.created(enrollment));
  };
}
