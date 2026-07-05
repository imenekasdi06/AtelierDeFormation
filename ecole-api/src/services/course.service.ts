import { AppError } from '../utils/app-error.js';
import type { CourseRepository } from '../repositories/course.repository.js';
import type {
  CreateCourseDto,
  UpdateCourseDto,
  CourseFilters,
} from '../schemas/course.schema.js';

/**
 * Business logic for Course.
 * Enforces constraints from .github/constraints.md:
 * - CC-01: Slug uniqueness
 * - CC-02: Minimum French translation for publishing
 * - CC-03: Cannot delete course with active future sessions
 */
export class CourseService {
  constructor(private readonly courseRepo: CourseRepository) {}

  async findAll(filters: CourseFilters) {
    return this.courseRepo.findAll(filters);
  }

  async findById(id: string, locale?: string) {
    const course = await this.courseRepo.findById(id, locale);
    if (!course) {
      throw new AppError('COURSE_NOT_FOUND', 'Course not found.');
    }
    return course;
  }

  async findBySlug(slug: string, locale?: string) {
    const course = await this.courseRepo.findBySlug(slug, locale);
    if (!course) {
      throw new AppError('COURSE_NOT_FOUND', 'Course not found.');
    }
    return course;
  }

  async create(dto: CreateCourseDto) {
    // CC-01: Slug must be unique
    const slugTaken = await this.courseRepo.existsBySlug(dto.slug);
    if (slugTaken) {
      throw new AppError('COURSE_SLUG_TAKEN', `A course with slug "${dto.slug}" already exists.`);
    }

    // CC-02: Publishing requires French translation
    if (dto.isPublished) {
      const hasFr = dto.translations.some((t) => t.locale === 'fr');
      if (!hasFr) {
        throw new AppError(
          'COURSE_MISSING_TRANSLATION',
          'A French (fr) translation is required to publish a course.',
        );
      }
    }

    return this.courseRepo.create(dto);
  }

  async update(id: string, dto: UpdateCourseDto) {
    await this.findById(id);

    // CC-01: Slug uniqueness on update
    if (dto.slug !== undefined) {
      const slugTaken = await this.courseRepo.existsBySlug(dto.slug, id);
      if (slugTaken) {
        throw new AppError('COURSE_SLUG_TAKEN', `A course with slug "${dto.slug}" already exists.`);
      }
    }

    // CC-02: Cannot publish without French translation
    if (dto.isPublished === true) {
      if (dto.translations) {
        const hasFr = dto.translations.some((t) => t.locale === 'fr');
        if (!hasFr) {
          throw new AppError(
            'COURSE_MISSING_TRANSLATION',
            'A French (fr) translation is required to publish a course.',
          );
        }
      } else {
        // Publishing but not providing translations — check existing
        const hasFr = await this.courseRepo.hasFrenchTranslation(id);
        if (!hasFr) {
          throw new AppError(
            'COURSE_MISSING_TRANSLATION',
            'A French (fr) translation is required to publish a course.',
          );
        }
      }
    }

    return this.courseRepo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id);

    // CC-03: Cannot delete if has future active sessions
    const hasActiveSessions = await this.courseRepo.hasActiveSessions(id);
    if (hasActiveSessions) {
      throw new AppError(
        'COURSE_HAS_ACTIVE_SESSIONS',
        'Cannot delete a course with active upcoming sessions. Cancel or reschedule the sessions first.',
      );
    }

    await this.courseRepo.softDelete(id);
  }
}
