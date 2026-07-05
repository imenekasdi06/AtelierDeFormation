import { AppError } from '../utils/app-error.js';
import type { CategoryRepository } from '../repositories/category.repository.js';
import type {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryFilters,
} from '../schemas/category.schema.js';

/**
 * Business logic for Category.
 */
export class CategoryService {
  constructor(private readonly categoryRepo: CategoryRepository) {}

  async findAll(filters: CategoryFilters) {
    return this.categoryRepo.findAll(filters);
  }

  async findById(id: string) {
    const category = await this.categoryRepo.findById(id);
    if (!category) {
      throw new AppError('CATEGORY_NOT_FOUND', 'Category not found.');
    }
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const slugTaken = await this.categoryRepo.existsBySlug(dto.slug);
    if (slugTaken) {
      throw new AppError('CATEGORY_SLUG_TAKEN', `A category with slug "${dto.slug}" already exists.`);
    }

    return this.categoryRepo.create(dto);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findById(id); // Verify existence

    if (dto.slug !== undefined) {
      const slugTaken = await this.categoryRepo.existsBySlug(dto.slug, id);
      if (slugTaken) {
        throw new AppError('CATEGORY_SLUG_TAKEN', `A category with slug "${dto.slug}" already exists.`);
      }
    }

    return this.categoryRepo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id); // Verify existence

    const activeCourses = await this.categoryRepo.countActiveCourses(id);
    if (activeCourses > 0) {
      throw new AppError(
        'CATEGORY_HAS_COURSES',
        `Cannot delete category with ${activeCourses} active course(s). Remove or reassign the courses first.`,
      );
    }

    await this.categoryRepo.softDelete(id);
  }
}
