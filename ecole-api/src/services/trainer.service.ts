import argon2 from 'argon2';
import type { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/app-error.js';
import type { TrainerRepository } from '../repositories/trainer.repository.js';
import type { AuthRepository } from '../repositories/auth.repository.js';
import type { CreateTrainerDto, UpdateTrainerDto, TrainerFilters } from '../schemas/trainer.schema.js';
import type { PrismaTransaction } from '../types/index.js';
import { saveUploadedImage, deleteUploadedImageByUrl } from '../utils/file-upload.js';
import { env } from '../config/env.js';

export class TrainerService {
  constructor(
    private readonly trainerRepo: TrainerRepository,
    private readonly authRepo: AuthRepository,
    private readonly prisma: PrismaClient,
  ) {}

  async findAll(filters: TrainerFilters) {
    return this.trainerRepo.findAll(filters);
  }

  async findById(id: string) {
    const trainer = await this.trainerRepo.findById(id);
    if (!trainer) {
      throw new AppError('TRAINER_NOT_FOUND', 'Trainer not found.');
    }
    return trainer;
  }

  /**
   * Creates a trainer profile together with its backing User account
   * (role TRAINER) in a single transaction — there is no separate
   * "create user" endpoint, so trainer creation is the only onboarding path.
   */
  async create(dto: CreateTrainerDto) {
    // UC-01: email uniqueness
    const existingUser = await this.authRepo.findUserByEmail(dto.email);
    if (existingUser) {
      throw new AppError('EMAIL_ALREADY_TAKEN', 'This email address is already in use.');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    return this.prisma.$transaction(async (tx: PrismaTransaction) => {
      const user = await this.authRepo.createUser(
        {
          email: dto.email,
          firstName: dto.firstName,
          lastName: dto.lastName,
          passwordHash,
          role: 'TRAINER',
        },
        tx,
      );

      return this.trainerRepo.create(user.id, dto, tx);
    });
  }

  async update(id: string, dto: UpdateTrainerDto) {
    await this.findById(id);
    return this.trainerRepo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id);
    await this.trainerRepo.softDelete(id);
  }

  /**
   * Uploads and validates a trainer's profile photo (see constraints.md file
   * upload rules), replacing any previously uploaded photo.
   */
  async uploadPhoto(id: string, buffer: Buffer) {
    const trainer = await this.findById(id);
    const photoUrl = await saveUploadedImage(buffer, 'trainers', env.API_URL);
    await deleteUploadedImageByUrl(trainer.photoUrl, env.API_URL);
    return this.trainerRepo.update(id, { photoUrl });
  }
}
