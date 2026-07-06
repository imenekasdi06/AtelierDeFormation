import { AppError } from '../utils/app-error.js';
import type { GroupRepository } from '../repositories/group.repository.js';
import type { SessionRepository } from '../repositories/session.repository.js';
import type { ApplicationRepository } from '../repositories/application.repository.js';
import type {
  CreateGroupDto,
  UpdateGroupDto,
  GroupFilters,
  EnrollStudentDto,
} from '../schemas/group.schema.js';
import type { PrismaClient } from '@prisma/client';
import type { PrismaTransaction } from '../types/index.js';

/**
 * Business logic for Group.
 * Enforces:
 * - SC-01: Session capacity
 * - SC-02: Group capacity
 * - AC-04: Enrollment requires accepted application
 */
export class GroupService {
  constructor(
    private readonly groupRepo: GroupRepository,
    private readonly sessionRepo: SessionRepository,
    private readonly applicationRepo: ApplicationRepository,
    private readonly prisma: PrismaClient,
  ) {}

  async findAll(filters: GroupFilters) {
    return this.groupRepo.findAll(filters);
  }

  async findById(id: string) {
    const group = await this.groupRepo.findById(id);
    if (!group) {
      throw new AppError('GROUP_NOT_FOUND', 'Group not found.');
    }
    return group;
  }

  async create(dto: CreateGroupDto) {
    const session = await this.sessionRepo.findById(dto.sessionId);
    if (!session) {
      throw new AppError('SESSION_NOT_FOUND', 'The specified session does not exist.');
    }
    return this.groupRepo.create(dto);
  }

  async update(id: string, dto: UpdateGroupDto) {
    await this.findById(id);
    return this.groupRepo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id);
    await this.groupRepo.softDelete(id);
  }

  /**
   * Enrolls a student into a group.
   * Enforces SC-01, SC-02, and AC-04.
   */
  async enrollStudent(groupId: string, dto: EnrollStudentDto) {
    const group = await this.findById(groupId);

    // AC-04: Application must be ACCEPTED
    const application = await this.applicationRepo.findById(dto.applicationId);
    if (!application) {
      throw new AppError('APPLICATION_NOT_FOUND', 'Application not found.');
    }
    if (application.status !== 'ACCEPTED') {
      throw new AppError(
        'APPLICATION_NOT_ACCEPTED',
        'Only accepted applications can be enrolled.',
      );
    }

    // Use a transaction for atomic capacity checks + enrollment creation
    return this.prisma.$transaction(async (tx: PrismaTransaction) => {
      // SC-01: Session capacity check (atomic)
      const sessionEnrollmentCount = await this.groupRepo.countEnrollmentsBySession(
        group.session.id,
      );
      if (sessionEnrollmentCount >= group.session.capacity) {
        throw new AppError('SESSION_FULL', 'This session has reached its maximum capacity.');
      }

      // SC-02: Group capacity check (atomic)
      const groupEnrollmentCount = await this.groupRepo.countEnrollmentsByGroup(groupId);
      if (groupEnrollmentCount >= group.capacity) {
        throw new AppError('GROUP_FULL', 'This group has reached its maximum capacity.');
      }

      return this.groupRepo.createEnrollment({ applicationId: dto.applicationId, groupId }, tx);
    });
  }
}
