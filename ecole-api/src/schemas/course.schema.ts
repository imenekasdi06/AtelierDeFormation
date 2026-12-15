import * as z from 'zod';
import { VALIDATION, SUPPORTED_LOCALES } from '../config/validation.js';

// ─── Translation ──────────────────────────────────────────────

const courseTranslationSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES, { error: 'Invalid locale.' }),
  title: z
    .string()
    .min(VALIDATION.TITLE.MIN, `Title must be at least ${VALIDATION.TITLE.MIN} characters.`)
    .max(VALIDATION.TITLE.MAX, `Title must not exceed ${VALIDATION.TITLE.MAX} characters.`),
  description: z
    .string()
    .min(VALIDATION.DESCRIPTION.MIN, `Description must be at least ${VALIDATION.DESCRIPTION.MIN} characters.`)
    .max(VALIDATION.DESCRIPTION.MAX),
  objectives: z.string().max(VALIDATION.OBJECTIVES.MAX).optional().nullable(),
  prerequisites: z.string().max(VALIDATION.PREREQUISITES.MAX).optional().nullable(),
});

// ─── Create ───────────────────────────────────────────────────

export const createCourseSchema = z.object({
  slug: z
    .string()
    .min(VALIDATION.SLUG.MIN)
    .max(VALIDATION.SLUG.MAX)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),
  categoryId: z.string().optional().nullable(),
  durationHours: z
    .number()
    .int()
    .min(VALIDATION.DURATION_HOURS.MIN)
    .max(VALIDATION.DURATION_HOURS.MAX)
    .optional()
    .nullable(),
  price: z.number().min(0).max(99999999.99).optional().nullable(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional().nullable(),
  isPublished: z.boolean().default(false),
  translations: z.array(courseTranslationSchema).min(1, 'At least one translation is required.'),
});

export type CreateCourseDto = z.infer<typeof createCourseSchema>;

// ─── Update ───────────────────────────────────────────────────

export const updateCourseSchema = createCourseSchema.partial();
export type UpdateCourseDto = z.infer<typeof updateCourseSchema>;

// ─── Filters ─────────────────────────────────────────────────

export const courseFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(VALIDATION.PAGINATION.MAX_LIMIT)
    .default(VALIDATION.PAGINATION.DEFAULT_LIMIT),
  locale: z.enum(SUPPORTED_LOCALES).default('fr'),
  categoryId: z.string().optional(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  isPublished: z.coerce.boolean().optional(),
  search: z.string().max(200).optional(),
  sort: z.enum(['createdAt', 'title', 'durationHours', 'price']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export type CourseFilters = z.infer<typeof courseFiltersSchema>;
