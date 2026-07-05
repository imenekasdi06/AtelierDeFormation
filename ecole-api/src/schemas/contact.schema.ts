import * as z from 'zod';
import { VALIDATION } from '../config/validation.js';

export const submitContactSchema = z.object({
  name: z
    .string()
    .min(VALIDATION.NAME.MIN)
    .max(VALIDATION.NAME.MAX),
  email: z
    .string()
    .email('Must be a valid email address.')
    .max(VALIDATION.EMAIL.MAX)
    .transform((v) => v.toLowerCase()),
  subject: z
    .string()
    .min(VALIDATION.SUBJECT.MIN)
    .max(VALIDATION.SUBJECT.MAX),
  message: z
    .string()
    .min(VALIDATION.MESSAGE.MIN, `Message must be at least ${VALIDATION.MESSAGE.MIN} characters.`)
    .max(VALIDATION.MESSAGE.MAX),
});

export type SubmitContactDto = z.infer<typeof submitContactSchema>;

export const contactFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(VALIDATION.PAGINATION.MAX_LIMIT).default(VALIDATION.PAGINATION.DEFAULT_LIMIT),
  isRead: z.coerce.boolean().optional(),
  search: z.string().max(200).optional(),
});

export type ContactFilters = z.infer<typeof contactFiltersSchema>;

export const markReadSchema = z.object({
  isRead: z.boolean(),
});

export type MarkReadDto = z.infer<typeof markReadSchema>;
