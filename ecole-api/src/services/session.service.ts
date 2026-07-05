import { AppError } from '../utils/app-error.js';
import type { SessionRepository } from '../repositories/session.repository.js';
import type { CourseRepository } from '../repositories/course.repository.js';
import type { TrainerRepository } from '../repositories/trainer.repository.js';
import type {
  CreateSessionDto,
  UpdateSessionDto,
  SessionFilters,
} from '../schemas/session.schema.js';

/**
 * Business logic for Session.
 * Enforces constraints:
 * - SC-03: endDate > startDate
 * - SC-04: Session published only if course is published
 * - SC-05: Trainer must be active
 */
export class SessionService {
  constructor(
    private readonly sessionRepo: SessionRepository,
    private readonly courseRepo: CourseRepository,
    private readonly trainerRepo: TrainerRepository,
  ) {}

  async findAll(filters: SessionFilters) {
    return this.sessionRepo.findAll(filters);
  }

  async findById(id: string) {
    const session = await this.sessionRepo.findById(id);
    if (!session) {
      throw new AppError('SESSION_NOT_FOUND', 'Session not found.');
    }
    return session;
  }

  async create(dto: CreateSessionDto) {
    // Verify course exists
    const course = await this.courseRepo.findById(dto.courseId);
    if (!course) {
      throw new AppError('COURSE_NOT_FOUND', 'The specified course does not exist.');
    }

    // SC-04: Publishing requires course to be published
    if (dto.isPublished && !course.isPublished) {
      throw new AppError(
        'COURSE_NOT_PUBLISHED',
        'Cannot publish a session for an unpublished course.',
      );
    }

    // SC-05: Trainer must be active
    if (dto.trainerId) {
      const trainer = await this.trainerRepo.findById(dto.trainerId);
      if (!trainer) {
        throw new AppError('TRAINER_NOT_FOUND', 'The specified trainer does not exist.');
      }
      if (!trainer.user.isActive) {
        throw new AppError('TRAINER_INACTIVE', 'The specified trainer is inactive.');
      }
    }

    return this.sessionRepo.create(dto);
  }

  async update(id: string, dto: UpdateSessionDto) {
    const session = await this.findById(id);

    // SC-04: Publishing requires course to be published
    if (dto.isPublished === true) {
      const course = await this.courseRepo.findById(session.courseId);
      if (course && !course.isPublished) {
        throw new AppError(
          'COURSE_NOT_PUBLISHED',
          'Cannot publish a session for an unpublished course.',
        );
      }
    }

    // SC-05: Trainer must be active
    if (dto.trainerId) {
      const trainer = await this.trainerRepo.findById(dto.trainerId);
      if (!trainer) {
        throw new AppError('TRAINER_NOT_FOUND', 'The specified trainer does not exist.');
      }
      if (!trainer.user.isActive) {
        throw new AppError('TRAINER_INACTIVE', 'The specified trainer is inactive.');
      }
    }

    return this.sessionRepo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id);
    await this.sessionRepo.softDelete(id);
  }
}
