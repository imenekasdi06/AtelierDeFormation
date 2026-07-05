import type { PrismaClient, Prisma } from '@prisma/client';
import type { SubmitContactDto, ContactFilters, MarkReadDto } from '../schemas/contact.schema.js';
import { toPrismaSkipTake, buildPaginatedResult } from '../utils/pagination.js';

export class ContactRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: ContactFilters) {
    const { skip, take } = toPrismaSkipTake(filters);
    const where: Prisma.ContactMessageWhereInput = {
      ...(filters.isRead !== undefined && { isRead: filters.isRead }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search } },
          { email: { contains: filters.search } },
          { subject: { contains: filters.search } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.contactMessage.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          subject: true,
          isRead: true,
          createdAt: true,
        },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.contactMessage.count({ where }),
    ]);

    return buildPaginatedResult(items, total, filters);
  }

  async findById(id: string) {
    return this.prisma.contactMessage.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        subject: true,
        message: true,
        isRead: true,
        createdAt: true,
      },
    });
  }

  async create(data: SubmitContactDto) {
    return this.prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
      },
      select: { id: true, createdAt: true },
    });
  }

  async updateReadStatus(id: string, data: MarkReadDto) {
    return this.prisma.contactMessage.update({
      where: { id },
      data: { isRead: data.isRead },
      select: { id: true, isRead: true },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.contactMessage.delete({ where: { id } });
  }
}
