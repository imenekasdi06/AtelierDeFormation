import type { PrismaClient, Prisma } from '@prisma/client';
import { toPrismaDelegateClient, type PrismaTransaction } from '../types/index.js';
import type { CreateSessionDto, UpdateSessionDto, SessionFilters } from '../schemas/session.schema.js';
import { toPrismaSkipTake, buildPaginatedResult } from '../utils/pagination.js';
import type { PaginatedResult } from '../types/index.js';

export class SessionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: SessionFilters): Promise<PaginatedResult<unknown>> {
    const { skip, take } = toPrismaSkipTake(filters);
    const where = this.buildWhere(filters);

    const [items, total] = await Promise.all([
      this.prisma.session.findMany({
        where,
        select: {
          id: true,
          startDate: true,
          endDate: true,
          capacity: true,
          location: true,
          isPublished: true,
          createdAt: true,
          updatedAt: true,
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
          trainer: {
            select: {
              id: true,
              user: { select: { firstName: true, lastName: true } },
              translations: {
                where: { locale: filters.locale },
                select: { displayName: true, title: true },
              },
            },
          },
          _count: {
            select: {
              groups: { where: { deletedAt: null } },
            },
          },
        },
        skip,
        take,
        orderBy: { startDate: 'asc' },
      }),
      this.prisma.session.count({ where }),
    ]);

    return buildPaginatedResult(items, total, filters);
  }

  async findById(id: string) {
    return this.prisma.session.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        courseId: true,
        trainerId: true,
        startDate: true,
        endDate: true,
        capacity: true,
        location: true,
        isPublished: true,
        createdAt: true,
        updatedAt: true,
        course: {
          select: {
            id: true,
            slug: true,
            isPublished: true,
            translations: { select: { locale: true, title: true } },
          },
        },
        trainer: {
          select: {
            id: true,
            isPublished: true,
            user: { select: { id: true, firstName: true, lastName: true, isActive: true } },
            translations: { select: { locale: true, displayName: true, title: true } },
          },
        },
        groups: {
          where: { deletedAt: null },
          select: {
            id: true,
            name: true,
            capacity: true,
            _count: { select: { enrollments: true } },
          },
          orderBy: { name: 'asc' },
        },
        _count: { select: { groups: { where: { deletedAt: null } } } },
      },
    });
  }

  async countEnrollments(id: string): Promise<number> {
    const result = await this.prisma.enrollment.count({
      where: { group: { sessionId: id, deletedAt: null } },
    });
    return result;
  }

  async create(data: CreateSessionDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.session.create({
      data: {
        courseId: data.courseId,
        trainerId: data.trainerId ?? null,
        startDate: data.startDate,
        endDate: data.endDate,
        capacity: data.capacity,
        location: data.location ?? null,
        isPublished: data.isPublished,
      },
      select: { id: true },
    });
  }

  async update(id: string, data: UpdateSessionDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.session.update({
      where: { id },
      data: {
        ...(data.trainerId !== undefined && { trainerId: data.trainerId }),
        ...(data.startDate !== undefined && { startDate: data.startDate }),
        ...(data.endDate !== undefined && { endDate: data.endDate }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
      },
      select: { id: true },
    });
  }

  async softDelete(id: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.session.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async softDeleteByCourseId(courseId: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.session.updateMany({
      where: { courseId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
  }

  private buildWhere(filters: SessionFilters): Prisma.SessionWhereInput {
    return {
      deletedAt: null,
      ...(filters.courseId && { courseId: filters.courseId }),
      ...(filters.trainerId && { trainerId: filters.trainerId }),
      ...(filters.isPublished !== undefined && { isPublished: filters.isPublished }),
      ...(filters.upcoming && { startDate: { gt: new Date() } }),
    };
  }
}
