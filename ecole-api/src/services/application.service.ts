import { AppError } from '../utils/app-error.js';
import type { ApplicationRepository } from '../repositories/application.repository.js';
import type { CourseRepository } from '../repositories/course.repository.js';
import type {
  SubmitApplicationDto,
  UpdateApplicationStatusDto,
  ApplicationFilters,
} from '../schemas/application.schema.js';
import { sendEmail, loadEmailTemplate } from './email.service.js';
import { maskEmail } from '../utils/mask-pii.js';
import { env } from '../config/env.js';
import type { FastifyBaseLogger } from 'fastify';

/** Valid status transitions per AC-03 */
const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['REVIEWED'],
  REVIEWED: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: [],
  REJECTED: [],
};

/**
 * Business logic for Application.
 * Enforces constraints:
 * - AC-01: One active application per email per course
 * - AC-02: Application deadline (before first session)
 * - AC-03: Status transition machine
 */
export class ApplicationService {
  constructor(
    private readonly applicationRepo: ApplicationRepository,
    private readonly courseRepo: CourseRepository,
    private readonly logger: FastifyBaseLogger,
  ) {}

  async findAll(filters: ApplicationFilters) {
    return this.applicationRepo.findAll(filters);
  }

  async findById(id: string) {
    const application = await this.applicationRepo.findById(id);
    if (!application) {
      throw new AppError('APPLICATION_NOT_FOUND', 'Application not found.');
    }
    return application;
  }

  /**
   * Submits a new enrollment application.
   * Public endpoint — no authentication required.
   */
  async submit(dto: SubmitApplicationDto) {
    // Verify course exists and is published
    const course = await this.courseRepo.findById(dto.courseId);
    if (!course || !course.isPublished) {
      throw new AppError('COURSE_NOT_FOUND', 'The specified course was not found or is not available.');
    }

    // The chosen session must exist, be published, belong to this course, and
    // still be in the future (registration open).
    const session = await this.applicationRepo.findSessionForValidation(dto.sessionId);
    if (!session || !session.isPublished || session.courseId !== dto.courseId) {
      throw new AppError('SESSION_NOT_FOUND', 'The selected session is not available for this course.');
    }
    if (session.startDate.getTime() <= Date.now()) {
      throw new AppError(
        'APPLICATION_DEADLINE_PASSED',
        'Registration for the selected session has closed — it has already started.',
      );
    }

    // Capacity: an application occupies a seat unless it was rejected.
    const activeCount = await this.applicationRepo.countActiveBySession(dto.sessionId);
    if (activeCount >= session.capacity) {
      throw new AppError('SESSION_FULL', 'The selected session has reached its maximum capacity.');
    }

    // AC-01: One active application per email per course
    const existing = await this.applicationRepo.findActiveByEmailAndCourse(dto.email, dto.courseId);
    if (existing) {
      throw new AppError(
        'APPLICATION_ALREADY_EXISTS',
        'An active application for this course already exists for this email address.',
      );
    }

    const application = await this.applicationRepo.create(dto);

    // Send confirmation email (best-effort, non-blocking failure)
    this.sendConfirmationEmail(dto.email, dto.firstName).catch((err) => {
      this.logger.error({ err, email: maskEmail(dto.email) }, 'Failed to send application confirmation email');
    });

    return application;
  }

  /**
   * Updates the status of an application.
   * Enforces the state machine defined in AC-03.
   */
  async updateStatus(id: string, dto: UpdateApplicationStatusDto) {
    const application = await this.findById(id);

    // AC-03: Validate state transition
    const allowed = VALID_TRANSITIONS[application.status] ?? [];
    if (!allowed.includes(dto.status)) {
      throw new AppError(
        'INVALID_STATUS_TRANSITION',
        `Cannot transition from ${application.status} to ${dto.status}. ` +
          `Allowed transitions: ${allowed.join(', ') || 'none'}.`,
      );
    }

    const updated = await this.applicationRepo.updateStatus(id, {
      ...dto,
      reviewedAt: new Date(),
    });

    // Send status notification email (best-effort)
    if (updated.status === 'ACCEPTED' || updated.status === 'REJECTED') {
      this.sendStatusEmail(application.email, application.firstName, updated.status).catch((err) => {
        this.logger.error(
          { err, applicationId: id, status: updated.status },
          'Failed to send application status email',
        );
      });
    }

    return updated;
  }

  // ─── Private helpers ──────────────────────────────────────────

  private async sendConfirmationEmail(email: string, firstName: string): Promise<void> {
    const html = await loadEmailTemplate('application-received', 'fr', {
      firstName,
      appName: env.APP_NAME,
      appUrl: env.APP_URL,
    });

    await sendEmail({
      to: email,
      subject: `${env.APP_NAME} — Candidature reçue`,
      html,
    });
  }

  private async sendStatusEmail(email: string, firstName: string, status: string): Promise<void> {
    const templateName = status === 'ACCEPTED' ? 'application-accepted' : 'application-rejected';
    const html = await loadEmailTemplate(templateName, 'fr', {
      firstName,
      appName: env.APP_NAME,
      appUrl: env.APP_URL,
    });

    await sendEmail({
      to: email,
      subject: `${env.APP_NAME} — Mise à jour de votre candidature`,
      html,
    });
  }
}
