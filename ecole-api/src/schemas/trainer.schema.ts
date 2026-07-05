import * as z from 'zod';
import { VALIDATION, SUPPORTED_LOCALES } from '../config/validation.js';

const trainerTranslationSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES, { error: 'Invalid locale.' }),
  displayName: z
    .string()
    .min(VALIDATION.NAME.MIN)
    .max(VALIDATION.NAME.MAX),
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters.')
    .max(200),
  bio: z.string().max(VALIDATION.BIO.MAX).optional().nullable(),
});

export const createTrainerSchema = z.object({
  userId: z.string().cuid('Invalid user ID.'),
  photoUrl: z.string().url().optional().nullable(),
  isPublished: z.boolean().default(false),
  translations: z.array(trainerTranslationSchema).min(1, 'At least one translation is required.'),
});

export type CreateTrainerDto = z.infer<typeof createTrainerSchema>;

export const updateTrainerSchema = z.object({
  photoUrl: z.string().url().optional().nullable(),
  isPublished: z.boolean().optional(),
  translations: z.array(trainerTranslationSchema).optional(),
});

export type UpdateTrainerDto = z.infer<typeof updateTrainerSchema>;

export const trainerFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(VALIDATION.PAGINATION.MAX_LIMIT).default(VALIDATION.PAGINATION.DEFAULT_LIMIT),
  locale: z.enum(SUPPORTED_LOCALES).default('fr'),
  isPublished: z.coerce.boolean().optional(),
  search: z.string().max(200).optional(),
});

export type TrainerFilters = z.infer<typeof trainerFiltersSchema>;
