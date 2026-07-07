import type { PrismaClient, Prisma } from '@prisma/client';
import { toPrismaDelegateClient, type PrismaTransaction } from '../types/index.js';
import type {
  SubmitApplicationDto,
  UpdateApplicationStatusDto,
  ApplicationFilters,
} from '../schemas/application.schema.js';
import { toPrismaSkipTake, buildPaginatedResult } from '../utils/pagination.js';

export class ApplicationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: ApplicationFilters) {
    const { skip, take } = toPrismaSkipTake(filters);
    const where = this.buildWhere(filters);

    const [items, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          reviewedAt: true,
          course: {
            select: {
              id: true,
              slug: true,
              translations: {
                where: { locale: filters.locale },
                select: { title: true },
              },
            },
          },
          enrollment: {
            select: {
              id: true,
              enrolledAt: true,
              group: { select: { id: true, name: true } },
            },
          },
        },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.application.count({ where }),
    ]);

    return buildPaginatedResult(items, total, filters);
  }

  async findById(id: string) {
    return this.prisma.application.findUnique({
      where: { id },
      select: {
        id: true,
        courseId: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        message: true,
        status: true,
        reviewedAt: true,
        reviewNote: true,
        createdAt: true,
        updatedAt: true,
        course: {
          select: {
            id: true,
            slug: true,
            isPublished: true,
            translations: { select: { locale: true, title: true } },
            sessions: {
              where: { deletedAt: null },
              select: { id: true, startDate: true },
              orderBy: { startDate: 'asc' },
            },
          },
        },
        enrollment: {
          select: {
            id: true,
            enrolledAt: true,
            group: {
              select: { id: true, name: true, session: { select: { id: true, startDate: true } } },
            },
          },
        },
      },
    });
  }

  /**
   * Checks for an existing PENDING or ACCEPTED application for the same email + course.
   * Enforces constraint AC-01.
   */
  async findActiveByEmailAndCourse(
    email: string,
    courseId: string,
  ) {
    return this.prisma.application.findFirst({
      where: {
        email: email.toLowerCase(),
        courseId,
        status: { in: ['PENDING', 'ACCEPTED'] },
      },
      select: { id: true, status: true },
    });
  }

  /** Minimal session fields needed to validate a public application. */
  async findSessionForValidation(sessionId: string) {
    return this.prisma.session.findFirst({
      where: { id: sessionId, deletedAt: null },
      select: { id: true, courseId: true, isPublished: true, startDate: true, capacity: true },
    });
  }

  /**
   * Counts applications occupying a seat in a session — everything except
   * rejected ones. Used to enforce session capacity at submit time.
   */
  async countActiveBySession(sessionId: string): Promise<number> {
    return this.prisma.application.count({
      where: { sessionId, status: { not: 'REJECTED' } },
    });
  }

  async create(data: SubmitApplicationDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.application.create({
      data: {
        courseId: data.courseId,
        sessionId: data.sessionId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone ?? null,
        message: data.message ?? null,
        status: 'PENDING',
      },
      select: { id: true, status: true, createdAt: true },
    });
  }

  async updateStatus(
    id: string,
    data: UpdateApplicationStatusDto & { reviewedAt: Date },
    tx?: PrismaTransaction,
  ) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.application.update({
      where: { id },
      data: {
        status: data.status,
        reviewNote: data.reviewNote ?? null,
        reviewedAt: data.reviewedAt,
      },
      select: { id: true, status: true, reviewedAt: true },
    });
  }

  private buildWhere(filters: ApplicationFilters): Prisma.ApplicationWhereInput {
    return {
      ...(filters.courseId && { courseId: filters.courseId }),
      ...(filters.status && { status: filters.status }),
      ...(filters.search && {
        OR: [
          { firstName: { contains: filters.search } },
          { lastName: { contains: filters.search } },
          { email: { contains: filters.search } },
        ],
      }),
    };
  }
}
