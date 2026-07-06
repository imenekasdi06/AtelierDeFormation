import type { PrismaClient } from '@prisma/client';
import { toPrismaDelegateClient, type PrismaTransaction } from '../types/index.js';
import type { CreateGroupDto, UpdateGroupDto, GroupFilters } from '../schemas/group.schema.js';
import { toPrismaSkipTake, buildPaginatedResult } from '../utils/pagination.js';

export class GroupRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: GroupFilters) {
    const { skip, take } = toPrismaSkipTake(filters);
    const where = {
      deletedAt: null,
      ...(filters.sessionId && { sessionId: filters.sessionId }),
    };

    const [items, total] = await Promise.all([
      this.prisma.group.findMany({
        where,
        select: {
          id: true,
          name: true,
          capacity: true,
          sessionId: true,
          createdAt: true,
          updatedAt: true,
          session: {
            select: {
              id: true,
              startDate: true,
              endDate: true,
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
            },
          },
          _count: { select: { enrollments: true } },
        },
        skip,
        take,
        orderBy: { name: 'asc' },
      }),
      this.prisma.group.count({ where }),
    ]);

    return buildPaginatedResult(items, total, filters);
  }

  async findById(id: string) {
    return this.prisma.group.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        name: true,
        capacity: true,
        sessionId: true,
        createdAt: true,
        updatedAt: true,
        session: {
          select: {
            id: true,
            capacity: true,
            startDate: true,
            endDate: true,
          },
        },
        enrollments: {
          select: {
            id: true,
            enrolledAt: true,
            application: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
              },
            },
          },
          orderBy: { enrolledAt: 'asc' },
        },
        _count: { select: { enrollments: true } },
      },
    });
  }

  async countEnrollmentsBySession(sessionId: string): Promise<number> {
    return this.prisma.enrollment.count({
      where: { group: { sessionId, deletedAt: null } },
    });
  }

  async countEnrollmentsByGroup(groupId: string): Promise<number> {
    return this.prisma.enrollment.count({ where: { groupId } });
  }

  async create(data: CreateGroupDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.group.create({
      data: {
        sessionId: data.sessionId,
        name: data.name,
        capacity: data.capacity,
      },
      select: { id: true, name: true, capacity: true },
    });
  }

  async update(id: string, data: UpdateGroupDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.group.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
      },
      select: { id: true, name: true, capacity: true },
    });
  }

  async softDelete(id: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.group.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async createEnrollment(
    data: { applicationId: string; groupId: string },
    tx?: PrismaTransaction,
  ) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.enrollment.create({
      data,
      select: { id: true, enrolledAt: true },
    });
  }
}
