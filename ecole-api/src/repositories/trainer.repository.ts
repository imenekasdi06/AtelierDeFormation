import type { PrismaClient } from '@prisma/client';
import { toPrismaDelegateClient, type PrismaTransaction } from '../types/index.js';
import type { CreateTrainerDto, UpdateTrainerDto, TrainerFilters } from '../schemas/trainer.schema.js';
import { toPrismaSkipTake, buildPaginatedResult } from '../utils/pagination.js';

export class TrainerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: TrainerFilters) {
    const { skip, take } = toPrismaSkipTake(filters);
    const where = {
      deletedAt: null,
      ...(filters.isPublished !== undefined && { isPublished: filters.isPublished }),
      ...(filters.search && {
        translations: {
          some: {
            locale: filters.locale,
            displayName: { contains: filters.search },
          },
        },
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.trainer.findMany({
        where,
        select: {
          id: true,
          photoUrl: true,
          isPublished: true,
          createdAt: true,
          user: { select: { id: true, firstName: true, lastName: true, email: true, isActive: true } },
          translations: {
            where: { locale: filters.locale },
            select: { displayName: true, title: true, locale: true },
          },
          _count: { select: { sessions: { where: { deletedAt: null } } } },
        },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.trainer.count({ where }),
    ]);

    return buildPaginatedResult(items, total, filters);
  }

  async findById(id: string) {
    return this.prisma.trainer.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        photoUrl: true,
        isPublished: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            isActive: true,
            role: true,
          },
        },
        translations: {
          select: { id: true, locale: true, displayName: true, title: true, bio: true },
          orderBy: { locale: 'asc' },
        },
        sessions: {
          where: { deletedAt: null },
          select: {
            id: true,
            startDate: true,
            endDate: true,
            isPublished: true,
            course: {
              select: {
                id: true,
                slug: true,
                translations: { select: { locale: true, title: true } },
              },
            },
          },
          orderBy: { startDate: 'desc' },
          take: 5,
        },
      },
    });
  }

  async findByUserId(userId: string) {
    return this.prisma.trainer.findFirst({
      where: { userId, deletedAt: null },
      select: { id: true },
    });
  }

  async create(userId: string, data: CreateTrainerDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.trainer.create({
      data: {
        userId,
        photoUrl: data.photoUrl ?? null,
        isPublished: data.isPublished,
        translations: {
          create: data.translations.map((t) => ({
            locale: t.locale,
            displayName: t.displayName,
            title: t.title,
            bio: t.bio ?? null,
          })),
        },
      },
      select: { id: true },
    });
  }

  async update(id: string, data: UpdateTrainerDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);

    const translationOps =
      data.translations?.map((t) =>
        client.trainerTranslation.upsert({
          where: { trainerId_locale: { trainerId: id, locale: t.locale } },
          create: { trainerId: id, locale: t.locale, displayName: t.displayName, title: t.title, bio: t.bio ?? null },
          update: { displayName: t.displayName, title: t.title, bio: t.bio ?? null },
        }),
      ) ?? [];

    const [trainer] = await Promise.all([
      client.trainer.update({
        where: { id },
        data: {
          ...(data.photoUrl !== undefined && { photoUrl: data.photoUrl }),
          ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
        },
        select: { id: true },
      }),
      ...translationOps,
    ]);

    return trainer;
  }

  async softDelete(id: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.trainer.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
