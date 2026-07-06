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

// Trainer creation provisions the backing User account (role TRAINER) in the same
// transaction — there is no separate "create user" endpoint, so this is the only
// way to onboard a trainer.
export const createTrainerSchema = z.object({
  email: z.string().email('Must be a valid email address.').max(VALIDATION.EMAIL.MAX),
  firstName: z.string().min(VALIDATION.NAME.MIN).max(VALIDATION.NAME.MAX),
  lastName: z.string().min(VALIDATION.NAME.MIN).max(VALIDATION.NAME.MAX),
  // UC-02: at least 8 characters, 1 uppercase, 1 digit
  password: z
    .string()
    .min(VALIDATION.PASSWORD.MIN)
    .max(VALIDATION.PASSWORD.MAX)
    .regex(/^(?=.*[A-Z])(?=.*\d).+$/, 'Password must contain at least 1 uppercase letter and 1 digit.'),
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
