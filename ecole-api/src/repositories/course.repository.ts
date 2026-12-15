import type { PrismaClient, Prisma } from '@prisma/client';
import { toPrismaDelegateClient, type PrismaTransaction } from '../types/index.js';
import type { CreateCourseDto, UpdateCourseDto, CourseFilters } from '../schemas/course.schema.js';
import { toPrismaSkipTake, buildPaginatedResult } from '../utils/pagination.js';
import type { PaginatedResult } from '../types/index.js';

/**
 * Data access layer for Course entity.
 * All Prisma queries for courses live exclusively here.
 */
export class CourseRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: CourseFilters): Promise<PaginatedResult<unknown>> {
    const { skip, take } = toPrismaSkipTake(filters);
    const where = this.buildWhere(filters);

    const orderBy = this.buildOrderBy(filters);

    const [items, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        select: {
          id: true,
          slug: true,
          level: true,
          durationHours: true,
          price: true,
          isPublished: true,
          createdAt: true,
          updatedAt: true,
          category: {
            select: {
              id: true,
              slug: true,
              translations: {
                where: { locale: filters.locale },
                select: { name: true },
              },
            },
          },
          translations: {
            where: { locale: filters.locale },
            select: { title: true, description: true, locale: true },
          },
          _count: {
            select: {
              sessions: { where: { deletedAt: null } },
              applications: true,
            },
          },
        },
        skip,
        take,
        orderBy,
      }),
      this.prisma.course.count({ where }),
    ]);

    return buildPaginatedResult(items, total, filters);
  }

  async findById(id: string, locale?: string) {
    return this.prisma.course.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        slug: true,
        level: true,
        durationHours: true,
        price: true,
        isPublished: true,
        categoryId: true,
        createdAt: true,
        updatedAt: true,
        category: {
          select: {
            id: true,
            slug: true,
            translations: { select: { locale: true, name: true } },
          },
        },
        translations: {
          select: {
            id: true,
            locale: true,
            title: true,
            description: true,
            objectives: true,
            prerequisites: true,
          },
          orderBy: { locale: 'asc' },
        },
        _count: {
          select: {
            sessions: { where: { deletedAt: null } },
          },
        },
      },
    });
  }

  async findBySlug(slug: string, locale?: string) {
    return this.prisma.course.findFirst({
      where: { slug, deletedAt: null },
      select: {
        id: true,
        slug: true,
        level: true,
        durationHours: true,
        price: true,
        isPublished: true,
        categoryId: true,
        createdAt: true,
        updatedAt: true,
        category: {
          select: {
            id: true,
            slug: true,
            translations: {
              select: { locale: true, name: true },
            },
          },
        },
        translations: {
          select: {
            id: true,
            locale: true,
            title: true,
            description: true,
            objectives: true,
            prerequisites: true,
          },
          orderBy: { locale: 'asc' },
        },
        sessions: {
          where: { deletedAt: null, isPublished: true },
          select: {
            id: true,
            startDate: true,
            endDate: true,
            capacity: true,
            location: true,
            trainer: {
              select: {
                id: true,
                user: { select: { firstName: true, lastName: true } },
                translations: {
                  where: locale ? { locale: locale as 'fr' | 'ar' | 'kab' | 'en' } : undefined,
                  select: { displayName: true, title: true },
                },
              },
            },
            // Seats taken = applications not rejected. Lets clients show
            // remaining seats and hide full sessions on the apply form.
            _count: { select: { applications: { where: { status: { not: 'REJECTED' } } } } },
          },
          orderBy: { startDate: 'asc' },
        },
        _count: { select: { sessions: { where: { deletedAt: null } } } },
      },
    });
  }

  async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
    const count = await this.prisma.course.count({
      where: {
        slug,
        deletedAt: null,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
    return count > 0;
  }

  async hasFrenchTranslation(id: string): Promise<boolean> {
    const count = await this.prisma.courseTranslation.count({
      where: { courseId: id, locale: 'fr' },
    });
    return count > 0;
  }

  async hasActiveSessions(id: string): Promise<boolean> {
    const count = await this.prisma.session.count({
      where: {
        courseId: id,
        deletedAt: null,
        startDate: { gt: new Date() },
      },
    });
    return count > 0;
  }

  async create(data: CreateCourseDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.course.create({
      data: {
        slug: data.slug,
        categoryId: data.categoryId ?? null,
        durationHours: data.durationHours ?? null,
        price: data.price ?? null,
        level: data.level ?? null,
        isPublished: data.isPublished,
        translations: {
          create: data.translations.map((t) => ({
            locale: t.locale,
            title: t.title,
            description: t.description,
            objectives: t.objectives ?? null,
            prerequisites: t.prerequisites ?? null,
          })),
        },
      },
      select: { id: true, slug: true },
    });
  }

  async update(id: string, data: UpdateCourseDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);

    const translationOps =
      data.translations?.map((t) =>
        client.courseTranslation.upsert({
          where: { courseId_locale: { courseId: id, locale: t.locale } },
          create: {
            courseId: id,
            locale: t.locale,
            title: t.title,
            description: t.description,
            objectives: t.objectives ?? null,
            prerequisites: t.prerequisites ?? null,
          },
          update: {
            title: t.title,
            description: t.description,
            objectives: t.objectives ?? null,
            prerequisites: t.prerequisites ?? null,
          },
        }),
      ) ?? [];

    const [course] = await Promise.all([
      client.course.update({
        where: { id },
        data: {
          ...(data.slug !== undefined && { slug: data.slug }),
          ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
          ...(data.durationHours !== undefined && { durationHours: data.durationHours }),
          ...(data.price !== undefined && { price: data.price }),
          ...(data.level !== undefined && { level: data.level }),
          ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
        },
        select: { id: true, slug: true, isPublished: true },
      }),
      ...translationOps,
    ]);

    return course;
  }

  async softDelete(id: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.course.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  // ─── Private helpers ──────────────────────────────────────────

  private buildWhere(filters: CourseFilters): Prisma.CourseWhereInput {
    return {
      deletedAt: null,
      ...(filters.categoryId && { categoryId: filters.categoryId }),
      ...(filters.level && { level: filters.level }),
      ...(filters.isPublished !== undefined && { isPublished: filters.isPublished }),
      ...(filters.search && {
        translations: {
          some: {
            locale: filters.locale,
            title: { contains: filters.search },
          },
        },
      }),
    };
  }

  private buildOrderBy(filters: CourseFilters): Prisma.CourseOrderByWithRelationInput {
    if (filters.sort === 'title') {
      // Title sort proxied to createdAt — actual title sort requires raw SQL
      return { createdAt: filters.order };
    }
    return { [filters.sort]: filters.order };
  }
}
