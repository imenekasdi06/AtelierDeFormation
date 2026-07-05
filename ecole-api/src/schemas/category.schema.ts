import * as z from 'zod';
import { VALIDATION, SUPPORTED_LOCALES } from '../config/validation.js';

// ─── Translation ──────────────────────────────────────────────

const categoryTranslationSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES, { error: 'Invalid locale.' }),
  name: z
    .string()
    .min(VALIDATION.NAME.MIN, `Name must be at least ${VALIDATION.NAME.MIN} characters.`)
    .max(VALIDATION.NAME.MAX, `Name must not exceed ${VALIDATION.NAME.MAX} characters.`),
});

// ─── Create ───────────────────────────────────────────────────

export const createCategorySchema = z.object({
  slug: z
    .string()
    .min(VALIDATION.SLUG.MIN, `Slug must be at least ${VALIDATION.SLUG.MIN} characters.`)
    .max(VALIDATION.SLUG.MAX, `Slug must not exceed ${VALIDATION.SLUG.MAX} characters.`)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  sortOrder: z
    .number()
    .int()
    .min(VALIDATION.SORT_ORDER.MIN)
    .max(VALIDATION.SORT_ORDER.MAX)
    .default(0),
  translations: z
    .array(categoryTranslationSchema)
    .min(1, 'At least one translation is required.'),
});

export type CreateCategoryDto = z.infer<typeof createCategorySchema>;

// ─── Update ───────────────────────────────────────────────────

export const updateCategorySchema = createCategorySchema.partial();
export type UpdateCategoryDto = z.infer<typeof updateCategorySchema>;

// ─── Filters ─────────────────────────────────────────────────

export const categoryFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(VALIDATION.PAGINATION.MAX_LIMIT)
    .default(VALIDATION.PAGINATION.DEFAULT_LIMIT),
  locale: z.enum(SUPPORTED_LOCALES).default('fr'),
  search: z.string().max(200).optional(),
});

export type CategoryFilters = z.infer<typeof categoryFiltersSchema>;
