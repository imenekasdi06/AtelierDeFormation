import * as z from 'zod';
import { VALIDATION } from '@/lib/validation-constants';

const SUPPORTED_LOCALES = ['fr', 'ar', 'kab', 'en'] as const;

// ─── Application form ─────────────────────────────────────────

export const submitApplicationSchema = z.object({
  courseId: z.string().min(1, { message: 'validation.courseId.required' }),
  sessionId: z.string().min(1, { message: 'validation.sessionId.required' }),
  firstName: z
    .string()
    .min(VALIDATION.NAME.MIN, { message: 'validation.firstName.min' })
    .max(VALIDATION.NAME.MAX),
  lastName: z
    .string()
    .min(VALIDATION.NAME.MIN, { message: 'validation.lastName.min' })
    .max(VALIDATION.NAME.MAX),
  email: z
    .string()
    .email({ message: 'validation.email.invalid' })
    .max(VALIDATION.EMAIL.MAX),
  phone: z
    .string()
    .min(VALIDATION.PHONE.MIN, { message: 'validation.phone.min' })
    .max(VALIDATION.PHONE.MAX)
    .regex(/^\+?[\d\s\-().]+$/, { message: 'validation.phone.pattern' })
    .optional()
    .or(z.literal('')),
  message: z
    .string()
    .min(VALIDATION.MESSAGE.MIN, { message: 'validation.message.min' })
    .max(VALIDATION.MESSAGE.MAX)
    .optional()
    .or(z.literal('')),
});

export type SubmitApplicationFormValues = z.infer<typeof submitApplicationSchema>;

// ─── Category create/update (admin) ────────────────────────────

const categoryTranslationSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES),
  name: z
    .string()
    .min(VALIDATION.NAME.MIN, { message: 'validation.categoryName.min' })
    .max(VALIDATION.NAME.MAX, { message: 'validation.categoryName.max' }),
});

export const categoryFormSchema = z.object({
  slug: z
    .string()
    .min(VALIDATION.SLUG.MIN, { message: 'validation.slug.min' })
    .max(VALIDATION.SLUG.MAX, { message: 'validation.slug.max' })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'validation.slug.pattern' }),
  sortOrder: z.coerce.number().int().min(VALIDATION.SORT_ORDER.MIN).max(VALIDATION.SORT_ORDER.MAX).default(0),
  translations: z.array(categoryTranslationSchema).length(SUPPORTED_LOCALES.length, {
    message: 'validation.translations.required',
  }),
});

export type CategoryFormValues = z.input<typeof categoryFormSchema>;
export type CategoryFormOutput = z.output<typeof categoryFormSchema>;

// ─── Course create/update (admin) ─────────────────────────────

// Every locale tab is always present in the form (so the UI can show fixed fr/ar/kab/en tabs),
// but only tabs the admin actually fills in (non-empty title) are required to be well-formed
// and sent to the API — matching the backend's "at least one translation" contract instead of
// forcing all 4 locales to be filled before a course can be saved.
const courseTranslationFormSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES),
  title: z.string().max(VALIDATION.TITLE.MAX, { message: 'validation.title.max' }),
  description: z.string().max(VALIDATION.DESCRIPTION.MAX, { message: 'validation.description.max' }),
  objectives: z.string().max(3000).optional(),
  prerequisites: z.string().max(3000).optional(),
});

const emptyToUndefined = (v: unknown) => (v === '' || v === null ? undefined : v);

export const courseFormSchema = z.object({
  slug: z
    .string()
    .min(VALIDATION.SLUG.MIN, { message: 'validation.slug.min' })
    .max(VALIDATION.SLUG.MAX)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'validation.slug.pattern' }),
  categoryId: z.string().optional(),
  durationHours: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(VALIDATION.DURATION_HOURS.MIN).max(VALIDATION.DURATION_HOURS.MAX).optional(),
  ),
  price: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).max(99999999.99).optional(),
  ),
  level: z.preprocess(
    emptyToUndefined,
    z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  ),
  isPublished: z.boolean().default(false),
  translations: z
    .array(courseTranslationFormSchema)
    .superRefine((translations, ctx) => {
      translations.forEach((tr, index) => {
        if (tr.title.trim().length === 0) return;
        if (tr.title.trim().length < VALIDATION.TITLE.MIN) {
          ctx.addIssue({ code: 'custom', message: 'validation.title.min', path: [index, 'title'] });
        }
        if (tr.description.trim().length < VALIDATION.DESCRIPTION.MIN) {
          ctx.addIssue({ code: 'custom', message: 'validation.description.min', path: [index, 'description'] });
        }
      });
      if (!translations.some((tr) => tr.title.trim().length > 0)) {
        ctx.addIssue({ code: 'custom', message: 'validation.translations.required', path: [] });
      }
    })
    .transform((translations) => translations.filter((tr) => tr.title.trim().length > 0)),
});

export type CourseFormValues = z.input<typeof courseFormSchema>;
export type CourseFormOutput = z.output<typeof courseFormSchema>;

// ─── Group create (admin) ──────────────────────────────────────

export const groupFormSchema = z.object({
  sessionId: z.string().min(1, { message: 'validation.sessionId.required' }),
  name: z
    .string()
    .min(1, { message: 'validation.name.required' })
    .max(100, { message: 'validation.name.max' }),
  capacity: z.coerce
    .number()
    .int()
    .min(VALIDATION.CAPACITY.MIN, { message: 'validation.capacity.min' })
    .max(VALIDATION.CAPACITY.MAX, { message: 'validation.capacity.max' }),
});

export type GroupFormValues = z.input<typeof groupFormSchema>;
export type GroupFormOutput = z.output<typeof groupFormSchema>;

// ─── Session create/update (admin) ─────────────────────────────

export const sessionFormSchema = z
  .object({
    courseId: z.string().min(1, { message: 'validation.courseId.required' }),
    trainerId: z.string().optional(),
    startDate: z.string().min(1, { message: 'validation.startDate.required' }),
    endDate: z.string().min(1, { message: 'validation.endDate.required' }),
    capacity: z.coerce
      .number()
      .int()
      .min(VALIDATION.CAPACITY.MIN, { message: 'validation.capacity.min' })
      .max(VALIDATION.CAPACITY.MAX, { message: 'validation.capacity.max' }),
    location: z.string().max(VALIDATION.LOCATION.MAX, { message: 'validation.location.max' }).optional(),
    isPublished: z.boolean().default(false),
  })
  .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
    message: 'validation.endDate.afterStart',
    path: ['endDate'],
  });

export type SessionFormValues = z.input<typeof sessionFormSchema>;
export type SessionFormOutput = z.output<typeof sessionFormSchema>;

// ─── Trainer create/update (admin) ─────────────────────────────
// Trainer creation provisions the backing user account (email/password) in the
// same request — there is no separate "create user" flow. Account fields are only
// required in create mode; `buildTrainerFormSchema(isEdit)` toggles that requirement
// so the same tabbed translations UI can serve both create and edit.

const trainerTranslationFormSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES),
  displayName: z.string().max(VALIDATION.NAME.MAX, { message: 'validation.name.max' }),
  title: z.string().max(200, { message: 'validation.title.max' }),
  bio: z.string().max(VALIDATION.BIO.MAX, { message: 'validation.bio.max' }).optional(),
});

export function buildTrainerFormSchema(isEdit: boolean) {
  return z
    .object({
      email: z.string().optional().or(z.literal('')),
      firstName: z.string().optional().or(z.literal('')),
      lastName: z.string().optional().or(z.literal('')),
      password: z.string().optional().or(z.literal('')),
      isPublished: z.boolean().default(false),
      translations: z
        .array(trainerTranslationFormSchema)
        .superRefine((translations, ctx) => {
          translations.forEach((tr, index) => {
            if (tr.displayName.trim().length === 0) return;
            if (tr.displayName.trim().length < VALIDATION.NAME.MIN) {
              ctx.addIssue({ code: 'custom', message: 'validation.name.min', path: [index, 'displayName'] });
            }
            if (tr.title.trim().length < 2) {
              ctx.addIssue({ code: 'custom', message: 'validation.title.min', path: [index, 'title'] });
            }
          });
          if (!translations.some((tr) => tr.displayName.trim().length > 0)) {
            ctx.addIssue({ code: 'custom', message: 'validation.translations.required', path: [] });
          }
        })
        .transform((translations) => translations.filter((tr) => tr.displayName.trim().length > 0)),
    })
    .superRefine((data, ctx) => {
      if (isEdit) return;
      if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        ctx.addIssue({ code: 'custom', message: 'validation.email.invalid', path: ['email'] });
      }
      if (!data.firstName || data.firstName.trim().length < VALIDATION.NAME.MIN) {
        ctx.addIssue({ code: 'custom', message: 'validation.firstName.min', path: ['firstName'] });
      }
      if (!data.lastName || data.lastName.trim().length < VALIDATION.NAME.MIN) {
        ctx.addIssue({ code: 'custom', message: 'validation.lastName.min', path: ['lastName'] });
      }
      if (!data.password || data.password.length < VALIDATION.PASSWORD.MIN || !/(?=.*[A-Z])(?=.*\d)/.test(data.password)) {
        ctx.addIssue({ code: 'custom', message: 'validation.password.strength', path: ['password'] });
      }
    });
}

export type TrainerFormValues = z.input<ReturnType<typeof buildTrainerFormSchema>>;
export type TrainerFormOutput = z.output<ReturnType<typeof buildTrainerFormSchema>>;

// ─── Contact form ─────────────────────────────────────────────

export const contactFormSchema = z.object({
  name: z
    .string()
    .min(VALIDATION.NAME.MIN, { message: 'validation.name.min' })
    .max(VALIDATION.NAME.MAX),
  email: z.string().email({ message: 'validation.email.invalid' }).max(VALIDATION.EMAIL.MAX),
  subject: z
    .string()
    .min(VALIDATION.SUBJECT.MIN, { message: 'validation.subject.min' })
    .max(VALIDATION.SUBJECT.MAX),
  message: z
    .string()
    .min(VALIDATION.MESSAGE.MIN, { message: 'validation.message.min' })
    .max(VALIDATION.MESSAGE.MAX),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

// ─── Auth forms ───────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email({ message: 'validation.email.invalid' }),
  password: z
    .string()
    .min(1, { message: 'validation.password.required' })
    .max(VALIDATION.PASSWORD.MAX),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
