import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CourseService } from '../../services/course.service.js';
import { AppError } from '../../utils/app-error.js';

// ─── Mock repository ────────────────────────────────────────

const mockCourseRepo = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findBySlug: vi.fn(),
  existsBySlug: vi.fn(),
  hasFrenchTranslation: vi.fn(),
  hasActiveSessions: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
};

describe('CourseService', () => {
  let service: CourseService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new CourseService(mockCourseRepo as any);
  });

  // ─── create ─────────────────────────────────────────────────

  describe('create', () => {
    it('throws COURSE_SLUG_TAKEN when slug already exists', async () => {
      mockCourseRepo.existsBySlug.mockResolvedValue(true);

      await expect(
        service.create({
          slug: 'existing-slug',
          isPublished: false,
          translations: [{ locale: 'fr', title: 'Test', description: 'Description minimum requise.' }],
        }),
      ).rejects.toMatchObject({ code: 'COURSE_SLUG_TAKEN', statusCode: 409 });

      expect(mockCourseRepo.create).not.toHaveBeenCalled();
    });

    it('throws COURSE_MISSING_TRANSLATION when publishing without French translation', async () => {
      mockCourseRepo.existsBySlug.mockResolvedValue(false);

      await expect(
        service.create({
          slug: 'new-course',
          isPublished: true,
          translations: [{ locale: 'en', title: 'Test', description: 'A minimum length description here.' }],
        }),
      ).rejects.toMatchObject({ code: 'COURSE_MISSING_TRANSLATION', statusCode: 422 });
    });

    it('creates course when slug is unique and translations are valid', async () => {
      mockCourseRepo.existsBySlug.mockResolvedValue(false);
      mockCourseRepo.create.mockResolvedValue({ id: 'course-1', slug: 'new-course' });

      const result = await service.create({
        slug: 'new-course',
        isPublished: true,
        translations: [{ locale: 'fr', title: 'Nouveau cours', description: 'Description du nouveau cours ici.' }],
      });

      expect(result.id).toBe('course-1');
      expect(mockCourseRepo.create).toHaveBeenCalledOnce();
    });
  });

  // ─── delete ─────────────────────────────────────────────────

  describe('delete', () => {
    it('throws COURSE_NOT_FOUND when course does not exist', async () => {
      mockCourseRepo.findById.mockResolvedValue(null);

      await expect(service.delete('nonexistent')).rejects.toMatchObject({
        code: 'COURSE_NOT_FOUND',
        statusCode: 404,
      });
    });

    it('throws COURSE_HAS_ACTIVE_SESSIONS when future sessions exist', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1' });
      mockCourseRepo.hasActiveSessions.mockResolvedValue(true);

      await expect(service.delete('course-1')).rejects.toMatchObject({
        code: 'COURSE_HAS_ACTIVE_SESSIONS',
        statusCode: 409,
      });

      expect(mockCourseRepo.softDelete).not.toHaveBeenCalled();
    });

    it('soft-deletes course when no active sessions', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1' });
      mockCourseRepo.hasActiveSessions.mockResolvedValue(false);
      mockCourseRepo.softDelete.mockResolvedValue(undefined);

      await service.delete('course-1');

      expect(mockCourseRepo.softDelete).toHaveBeenCalledWith('course-1');
    });
  });
});
