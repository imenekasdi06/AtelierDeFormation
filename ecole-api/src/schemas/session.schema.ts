import * as z from 'zod';
import { VALIDATION, SUPPORTED_LOCALES } from '../config/validation.js';

// ─── Create ───────────────────────────────────────────────────

export const createSessionSchema = z
  .object({
    courseId: z.string().cuid('Invalid course ID.'),
    trainerId: z.string().cuid('Invalid trainer ID.').optional().nullable(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    capacity: z
      .number()
      .int()
      .min(VALIDATION.CAPACITY.MIN)
      .max(VALIDATION.CAPACITY.MAX),
    location: z.string().max(VALIDATION.LOCATION.MAX).optional().nullable(),
    isPublished: z.boolean().default(false),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: 'End date must be after start date.',
    path: ['endDate'],
  });

export type CreateSessionDto = z.infer<typeof createSessionSchema>;

// ─── Update ───────────────────────────────────────────────────

export const updateSessionSchema = z
  .object({
    trainerId: z.string().cuid().optional().nullable(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    capacity: z.number().int().min(VALIDATION.CAPACITY.MIN).max(VALIDATION.CAPACITY.MAX).optional(),
    location: z.string().max(VALIDATION.LOCATION.MAX).optional().nullable(),
    isPublished: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate > data.startDate;
      }
      return true;
    },
    {
      message: 'End date must be after start date.',
      path: ['endDate'],
    },
  );

export type UpdateSessionDto = z.infer<typeof updateSessionSchema>;

// ─── Filters ─────────────────────────────────────────────────

export const sessionFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(VALIDATION.PAGINATION.MAX_LIMIT)
    .default(VALIDATION.PAGINATION.DEFAULT_LIMIT),
  locale: z.enum(SUPPORTED_LOCALES).default('fr'),
  courseId: z.string().optional(),
  trainerId: z.string().optional(),
  isPublished: z.coerce.boolean().optional(),
  upcoming: z.coerce.boolean().optional(),
});

export type SessionFilters = z.infer<typeof sessionFiltersSchema>;
