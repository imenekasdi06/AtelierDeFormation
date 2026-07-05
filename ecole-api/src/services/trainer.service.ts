import { AppError } from '../utils/app-error.js';
import type { TrainerRepository } from '../repositories/trainer.repository.js';
import type { AuthRepository } from '../repositories/auth.repository.js';
import type { CreateTrainerDto, UpdateTrainerDto, TrainerFilters } from '../schemas/trainer.schema.js';

export class TrainerService {
  constructor(
    private readonly trainerRepo: TrainerRepository,
    private readonly authRepo: AuthRepository,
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

  async create(dto: CreateTrainerDto) {
    // Verify the user exists
    const user = await this.authRepo.findUserById(dto.userId);
    if (!user) {
      throw new AppError('USER_NOT_FOUND', 'The specified user does not exist.');
    }

    // Prevent creating a second trainer profile for the same user
    const existing = await this.trainerRepo.findByUserId(dto.userId);
    if (existing) {
      throw new AppError('CONFLICT', 'A trainer profile already exists for this user.');
    }

    return this.trainerRepo.create(dto);
  }

  async update(id: string, dto: UpdateTrainerDto) {
    await this.findById(id);
    return this.trainerRepo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id);
    await this.trainerRepo.softDelete(id);
  }
}
