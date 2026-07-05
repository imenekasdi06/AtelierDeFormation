import * as z from 'zod';
import { VALIDATION } from '@/lib/validation-constants';

const SUPPORTED_LOCALES = ['fr', 'ar', 'kab', 'en'] as const;

// ─── Application form ─────────────────────────────────────────

export const submitApplicationSchema = z.object({
  courseId: z.string().min(1, { message: 'validation.courseId.required' }),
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

// ─── Course create/update (admin) ─────────────────────────────

const courseTranslationSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES),
  title: z
    .string()
    .min(VALIDATION.TITLE.MIN, { message: 'validation.title.min' })
    .max(VALIDATION.TITLE.MAX),
  description: z
    .string()
    .min(VALIDATION.DESCRIPTION.MIN, { message: 'validation.description.min' })
    .max(VALIDATION.DESCRIPTION.MAX),
  objectives: z.string().max(3000).optional(),
  prerequisites: z.string().max(3000).optional(),
});

export const courseFormSchema = z.object({
  slug: z
    .string()
    .min(VALIDATION.SLUG.MIN, { message: 'validation.slug.min' })
    .max(VALIDATION.SLUG.MAX)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'validation.slug.pattern' }),
  categoryId: z.string().optional(),
  durationHours: z.coerce.number().int().min(1).max(10000).optional(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  isPublished: z.boolean().default(false),
  translations: z
    .array(courseTranslationSchema)
    .min(1, { message: 'validation.translations.required' }),
});

export type CourseFormValues = z.infer<typeof courseFormSchema>;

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
