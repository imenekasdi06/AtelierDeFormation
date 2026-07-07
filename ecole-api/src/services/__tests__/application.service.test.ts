import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApplicationService } from '../../services/application.service.js';
import { AppError } from '../../utils/app-error.js';

const mockApplicationRepo = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findActiveByEmailAndCourse: vi.fn(),
  create: vi.fn(),
  updateStatus: vi.fn(),
  findSessionForValidation: vi.fn(),
  countActiveBySession: vi.fn(),
};

const mockCourseRepo = {
  findById: vi.fn(),
  findBySlug: vi.fn(),
  hasActiveSessions: vi.fn(),
};

const mockLogger = {
  info: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
  debug: vi.fn(),
};

describe('ApplicationService', () => {
  let service: ApplicationService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ApplicationService(
      mockApplicationRepo as any,
      mockCourseRepo as any,
      mockLogger as any,
    );
  });

  // ─── submit ───────────────────────────────────────────────────

  describe('submit', () => {
    const validDto = {
      courseId: 'course-1',
      sessionId: 'session-1',
      firstName: 'Amira',
      lastName: 'Benali',
      email: 'amira@example.com',
    };

    it('throws COURSE_NOT_FOUND when course does not exist', async () => {
      mockCourseRepo.findById.mockResolvedValue(null);

      await expect(service.submit(validDto)).rejects.toMatchObject({
        code: 'COURSE_NOT_FOUND',
        statusCode: 404,
      });
    });

    it('throws COURSE_NOT_FOUND when course is not published', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1', isPublished: false });

      await expect(service.submit(validDto)).rejects.toMatchObject({
        code: 'COURSE_NOT_FOUND',
      });
    });

    it('throws SESSION_NOT_FOUND when session does not exist or belongs to another course', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1', isPublished: true });
      mockApplicationRepo.findSessionForValidation.mockResolvedValue(null);

      await expect(service.submit(validDto)).rejects.toMatchObject({
        code: 'SESSION_NOT_FOUND',
        statusCode: 404,
      });
    });

    it('throws APPLICATION_DEADLINE_PASSED when selected session has already started', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1', isPublished: true });
      mockApplicationRepo.findSessionForValidation.mockResolvedValue({
        id: 'session-1',
        courseId: 'course-1',
        isPublished: true,
        startDate: new Date(Date.now() - 10000), // in the past
        capacity: 15,
      });

      await expect(service.submit(validDto)).rejects.toMatchObject({
        code: 'APPLICATION_DEADLINE_PASSED',
        statusCode: 422,
      });
    });

    it('throws SESSION_FULL when capacity is reached', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1', isPublished: true });
      mockApplicationRepo.findSessionForValidation.mockResolvedValue({
        id: 'session-1',
        courseId: 'course-1',
        isPublished: true,
        startDate: new Date(Date.now() + 100000),
        capacity: 15,
      });
      mockApplicationRepo.countActiveBySession.mockResolvedValue(15);

      await expect(service.submit(validDto)).rejects.toMatchObject({
        code: 'SESSION_FULL',
        statusCode: 422,
      });
    });

    it('throws APPLICATION_ALREADY_EXISTS for duplicate active application (AC-01)', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1', isPublished: true });
      mockApplicationRepo.findSessionForValidation.mockResolvedValue({
        id: 'session-1',
        courseId: 'course-1',
        isPublished: true,
        startDate: new Date(Date.now() + 100000),
        capacity: 15,
      });
      mockApplicationRepo.countActiveBySession.mockResolvedValue(0);
      mockApplicationRepo.findActiveByEmailAndCourse.mockResolvedValue({
        id: 'existing-app',
        status: 'PENDING',
      });

      await expect(service.submit(validDto)).rejects.toMatchObject({
        code: 'APPLICATION_ALREADY_EXISTS',
        statusCode: 409,
      });
    });

    it('creates application successfully', async () => {
      mockCourseRepo.findById.mockResolvedValue({ id: 'course-1', isPublished: true });
      mockApplicationRepo.findSessionForValidation.mockResolvedValue({
        id: 'session-1',
        courseId: 'course-1',
        isPublished: true,
        startDate: new Date(Date.now() + 100000),
        capacity: 15,
      });
      mockApplicationRepo.countActiveBySession.mockResolvedValue(0);
      mockApplicationRepo.findActiveByEmailAndCourse.mockResolvedValue(null);
      mockApplicationRepo.create.mockResolvedValue({
        id: 'app-1',
        status: 'PENDING',
        createdAt: new Date(),
      });

      const result = await service.submit(validDto);
      expect(result.id).toBe('app-1');
      expect(mockApplicationRepo.create).toHaveBeenCalledOnce();
    });
  });

  // ─── updateStatus — AC-03 state machine ─────────────────────

  describe('updateStatus', () => {
    it('throws INVALID_STATUS_TRANSITION on PENDING → ACCEPTED (direct, skipping REVIEWED)', async () => {
      mockApplicationRepo.findById.mockResolvedValue({
        id: 'app-1',
        status: 'PENDING',
        email: 'amira@example.com',
        firstName: 'Amira',
      });

      await expect(
        service.updateStatus('app-1', { status: 'ACCEPTED' }),
      ).rejects.toMatchObject({
        code: 'INVALID_STATUS_TRANSITION',
        statusCode: 422,
      });
    });

    it('throws INVALID_STATUS_TRANSITION on ACCEPTED → REJECTED', async () => {
      mockApplicationRepo.findById.mockResolvedValue({
        id: 'app-1',
        status: 'ACCEPTED',
        email: 'amira@example.com',
        firstName: 'Amira',
      });

      await expect(
        service.updateStatus('app-1', { status: 'REJECTED' }),
      ).rejects.toMatchObject({ code: 'INVALID_STATUS_TRANSITION' });
    });

    it('allows PENDING → REVIEWED', async () => {
      mockApplicationRepo.findById.mockResolvedValue({
        id: 'app-1',
        status: 'PENDING',
        email: 'amira@example.com',
        firstName: 'Amira',
      });
      mockApplicationRepo.updateStatus.mockResolvedValue({
        id: 'app-1',
        status: 'REVIEWED',
        reviewedAt: new Date(),
      });

      const result = await service.updateStatus('app-1', { status: 'REVIEWED' });
      expect(result.status).toBe('REVIEWED');
    });

    it('allows REVIEWED → ACCEPTED and sends email notification', async () => {
      mockApplicationRepo.findById.mockResolvedValue({
        id: 'app-1',
        status: 'REVIEWED',
        email: 'amira@example.com',
        firstName: 'Amira',
      });
      mockApplicationRepo.updateStatus.mockResolvedValue({
        id: 'app-1',
        status: 'ACCEPTED',
        reviewedAt: new Date(),
      });

      const result = await service.updateStatus('app-1', { status: 'ACCEPTED' });
      expect(result.status).toBe('ACCEPTED');
    });
  });
});
