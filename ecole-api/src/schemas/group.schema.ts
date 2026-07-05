import * as z from 'zod';
import { VALIDATION, SUPPORTED_LOCALES } from '../config/validation.js';

export const createGroupSchema = z.object({
  sessionId: z.string().cuid('Invalid session ID.'),
  name: z
    .string()
    .min(1, 'Group name is required.')
    .max(100, 'Group name must not exceed 100 characters.'),
  capacity: z
    .number()
    .int()
    .min(VALIDATION.CAPACITY.MIN)
    .max(VALIDATION.CAPACITY.MAX),
});

export type CreateGroupDto = z.infer<typeof createGroupSchema>;

export const updateGroupSchema = createGroupSchema.omit({ sessionId: true }).partial();
export type UpdateGroupDto = z.infer<typeof updateGroupSchema>;

export const enrollStudentSchema = z.object({
  applicationId: z.string().cuid('Invalid application ID.'),
});
export type EnrollStudentDto = z.infer<typeof enrollStudentSchema>;

export const groupFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(VALIDATION.PAGINATION.MAX_LIMIT).default(VALIDATION.PAGINATION.DEFAULT_LIMIT),
  sessionId: z.string().optional(),
  locale: z.enum(SUPPORTED_LOCALES).default('fr'),
});

export type GroupFilters = z.infer<typeof groupFiltersSchema>;
