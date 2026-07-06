import type { FastifyRequest, FastifyReply } from 'fastify';
import { ApiResponse } from '../utils/api-response.js';
import { AppError } from '../utils/app-error.js';
import type { TrainerService } from '../services/trainer.service.js';
import type { CreateTrainerDto, UpdateTrainerDto, TrainerFilters } from '../schemas/trainer.schema.js';

export class TrainerController {
  constructor(private readonly trainerService: TrainerService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.query as TrainerFilters;
    const result = await this.trainerService.findAll(query);
    return reply.send(ApiResponse.paginated(result));
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const trainer = await this.trainerService.findById(params.id);
    return reply.send(ApiResponse.success(trainer));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as CreateTrainerDto;
    const trainer = await this.trainerService.create(body);
    return reply.status(201).send(ApiResponse.created(trainer));
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as UpdateTrainerDto;
    const trainer = await this.trainerService.update(params.id, body);
    return reply.send(ApiResponse.success(trainer));
  };

  delete = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    await this.trainerService.delete(params.id);
    return reply.status(204).send();
  };

  uploadPhoto = async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const file = await request.file();
    if (!file) {
      throw new AppError('NO_FILE_UPLOADED', 'No file was uploaded.');
    }
    const buffer = await file.toBuffer();
    if (file.file.truncated) {
      throw new AppError('FILE_TOO_LARGE', 'The uploaded file exceeds the 2 MB size limit.');
    }
    const trainer = await this.trainerService.uploadPhoto(params.id, buffer);
    return reply.send(ApiResponse.success(trainer));
  };
}
