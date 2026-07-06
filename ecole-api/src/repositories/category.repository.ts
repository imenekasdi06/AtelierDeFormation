import type { PrismaClient } from '@prisma/client';
import { toPrismaDelegateClient, type PrismaTransaction } from '../types/index.js';
import type { CreateCategoryDto, UpdateCategoryDto, CategoryFilters } from '../schemas/category.schema.js';
import { toPrismaSkipTake, buildPaginatedResult } from '../utils/pagination.js';
import type { PaginatedResult } from '../types/index.js';

type CategoryListItem = {
  id: string;
  slug: string;
  sortOrder: number;
  createdAt: Date;
  translations: Array<{ name: string; locale: string }>;
  _count: { courses: number };
};
/**
 * Data access layer for Category.
 * All Prisma queries for categories live exclusively here.
 */
export class CategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters: CategoryFilters): Promise<PaginatedResult<CategoryListItem>> {
    const { skip, take } = toPrismaSkipTake(filters);

    const where = {
      deletedAt: null,
      ...(filters.search && {
        translations: {
          some: {
            locale: filters.locale,
            name: { contains: filters.search },
          },
        },
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.category.findMany({
        where,
        select: {
          id: true,
          slug: true,
          sortOrder: true,
          createdAt: true,
          translations: {
            where: { locale: filters.locale },
            select: { name: true, locale: true },
          },
          _count: { select: { courses: { where: { deletedAt: null } } } },
        },
        skip,
        take,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.category.count({ where }),
    ]);

    return buildPaginatedResult(items, total, filters);
  }

  async findById(id: string) {
    return this.prisma.category.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        slug: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true,
        translations: {
          select: { id: true, locale: true, name: true },
          orderBy: { locale: 'asc' },
        },
        _count: { select: { courses: { where: { deletedAt: null } } } },
      },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.category.findFirst({
      where: { slug, deletedAt: null },
      select: { id: true, slug: true },
    });
  }

  async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
    const count = await this.prisma.category.count({
      where: {
        slug,
        deletedAt: null,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
    return count > 0;
  }

  async create(data: CreateCategoryDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    return client.category.create({
      data: {
        slug: data.slug,
        sortOrder: data.sortOrder,
        translations: {
          create: data.translations.map((t) => ({
            locale: t.locale,
            name: t.name,
          })),
        },
      },
      select: { id: true, slug: true },
    });
  }

  async update(id: string, data: UpdateCategoryDto, tx?: PrismaTransaction) {
    const client = toPrismaDelegateClient(tx ?? this.prisma);

    // Upsert translations
    const translationOps = data.translations?.map((t) =>
      client.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: id, locale: t.locale } },
        create: { categoryId: id, locale: t.locale, name: t.name },
        update: { name: t.name },
      }),
    ) ?? [];

    const [category] = await Promise.all([
      client.category.update({
        where: { id },
        data: {
          ...(data.slug !== undefined && { slug: data.slug }),
          ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        },
        select: { id: true, slug: true, sortOrder: true },
      }),
      ...translationOps,
    ]);

    return category;
  }

  async softDelete(id: string, tx?: PrismaTransaction): Promise<void> {
    const client = toPrismaDelegateClient(tx ?? this.prisma);
    await client.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async countActiveCourses(id: string): Promise<number> {
    return this.prisma.course.count({
      where: { categoryId: id, deletedAt: null },
    });
  }
}
