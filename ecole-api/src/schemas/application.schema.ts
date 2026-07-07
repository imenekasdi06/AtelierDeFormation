import * as z from 'zod';
import { VALIDATION, SUPPORTED_LOCALES } from '../config/validation.js';

// ─── Submit Application (public) ─────────────────────────────

export const submitApplicationSchema = z.object({
  courseId: z.string().cuid('Invalid course ID.'),
  sessionId: z.string().cuid('Invalid session ID.'),
  firstName: z
    .string()
    .min(VALIDATION.NAME.MIN)
    .max(VALIDATION.NAME.MAX),
  lastName: z
    .string()
    .min(VALIDATION.NAME.MIN)
    .max(VALIDATION.NAME.MAX),
  email: z
    .string()
    .email('Must be a valid email address.')
    .max(VALIDATION.EMAIL.MAX)
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .min(VALIDATION.PHONE.MIN, 'Phone number must be at least 7 characters.')
    .max(VALIDATION.PHONE.MAX)
    .regex(/^\+?[\d\s\-().]+$/, 'Invalid phone number format.')
    .optional()
    .nullable(),
  message: z
    .string()
    .min(VALIDATION.MESSAGE.MIN)
    .max(VALIDATION.MESSAGE.MAX)
    .optional()
    .nullable(),
});

export type SubmitApplicationDto = z.infer<typeof submitApplicationSchema>;

// ─── Update Status (admin) ────────────────────────────────────

export const updateApplicationStatusSchema = z.object({
  status: z.enum(['REVIEWED', 'ACCEPTED', 'REJECTED'], {
    error: 'Status must be REVIEWED, ACCEPTED, or REJECTED.',
  }),
  reviewNote: z
    .string()
    .max(VALIDATION.REVIEW_NOTE.MAX)
    .optional()
    .nullable(),
});

export type UpdateApplicationStatusDto = z.infer<typeof updateApplicationStatusSchema>;

// ─── Filters ─────────────────────────────────────────────────

export const applicationFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(VALIDATION.PAGINATION.MAX_LIMIT)
    .default(VALIDATION.PAGINATION.DEFAULT_LIMIT),
  courseId: z.string().optional(),
  status: z.enum(['PENDING', 'REVIEWED', 'ACCEPTED', 'REJECTED']).optional(),
  search: z.string().max(200).optional(),
  locale: z.enum(SUPPORTED_LOCALES).default('fr'),
});

export type ApplicationFilters = z.infer<typeof applicationFiltersSchema>;
