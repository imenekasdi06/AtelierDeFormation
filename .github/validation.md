# Validation

## Principle: Double Validation, Independent Schemas

All user input is validated **twice**:
1. **Frontend** — Zod v4 (immediate feedback, UX)
2. **Backend** — Zod v4 (authoritative, security)

**Schemas are defined independently in each project.**
They may look similar — that is acceptable and intentional.
Shared hosting means no shared packages — schemas cannot be imported across projects.
The backend is always the source of truth.

---

## Zod v4 Import Convention

```typescript
// ✅ CORRECT — Zod v4 namespace import (preferred in v4)
import * as z from 'zod';

// ✅ Also valid in Zod v4
import { z } from 'zod';

// ❌ NOT valid — Zod v4 removed some named exports
import Zod from 'zod'; // default export removed in v4
```

---

## Backend Validation (Zod v4 in `ecole-api/`)

### Location
All Zod schemas live in `ecole-api/src/schemas/` — one file per domain.

### Structure

```typescript
// ecole-api/src/schemas/course.schema.ts
import * as z from 'zod';

export const createCourseSchema = z.object({
  slug: z.string()
    .min(3, 'Slug must be at least 3 characters.')
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only.'),

  categoryId: z.string().optional().nullable(),

  durationHours: z.number().int().min(1).max(1000).optional(),

  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),

  isPublished: z.boolean().default(false),

  translations: z.array(
    z.object({
      locale: z.enum(['fr', 'ar', 'kab', 'en']),
      title: z.string().min(2).max(200),
      description: z.string().min(10).max(5000),
    })
  ).min(1),
});

export type CreateCourseDto = z.infer<typeof createCourseSchema>;

export const updateCourseSchema = createCourseSchema.partial();
export type UpdateCourseDto = z.infer<typeof updateCourseSchema>;

export const courseFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  locale: z.enum(['fr', 'ar', 'kab', 'en']).default('fr'),
  categoryId: z.string().optional(),
  search: z.string().max(200).optional(),
  isPublished: z.coerce.boolean().optional(),
});
```

### Integration with Fastify (fastify-type-provider-zod)

```typescript
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

// In app setup
fastify.setValidatorCompiler(validatorCompiler);
fastify.setSerializerCompiler(serializerCompiler);

// In route plugin
fastify.post('/', {
  schema: { body: createCourseSchema },
}, courseController.create);
// Fastify auto-returns 400 with Zod's error details on validation failure
```

---

## Frontend Validation (Zod v4 in `ecole-web/`)

### Location
All Zod schemas live in `ecole-web/features/<module>/schemas/` — one file per form.

### Structure

```typescript
// ecole-web/features/courses/schemas/create-course.schema.ts
import * as z from 'zod';  // Zod v4

export const createCourseSchema = z.object({
  slug: z
    .string()
    .min(3, { message: 'validation.slug.min' })
    .max(100, { message: 'validation.slug.max' })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'validation.slug.pattern' }),

  translations: z.array(
    z.object({
      locale: z.enum(['fr', 'ar', 'kab', 'en']),
      title: z.string().min(2, { message: 'validation.title.min' }).max(200),
      description: z.string().min(10, { message: 'validation.description.min' }),
    })
  ).min(1),

  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  durationHours: z.coerce.number().int().min(1).max(1000).optional(),
  isPublished: z.boolean().default(false),
});

export type CreateCourseFormValues = z.infer<typeof createCourseSchema>;
```

> **These schemas are NOT imported from `ecole-api/`.**
> They are defined locally in `ecole-web/` and independently maintained.

### i18n Validation Messages

Zod error messages use i18n keys (e.g., `'validation.slug.min'`). The form component translates them:

```tsx
const t = useTranslations();

{errors.slug && <p className="text-destructive">{t(errors.slug.message as string)}</p>}
```

Translation keys in `messages/{locale}/validation.json`:
```json
{
  "slug": {
    "min": "Le slug doit contenir au moins 3 caractères.",
    "pattern": "Le slug ne peut contenir que des lettres minuscules, des chiffres et des tirets."
  }
}
```

---

## Validation Constants (Each Project Defines Its Own)

```typescript
// ecole-web/lib/validation-constants.ts  AND  ecole-api/src/config/validation.ts
// Defined INDEPENDENTLY in each project — NOT shared
export const VALIDATION = {
  SLUG: { MIN: 3, MAX: 100 },
  TITLE: { MIN: 2, MAX: 200 },
  DESCRIPTION: { MIN: 10, MAX: 5000 },
  EMAIL: { MAX: 254 },
  NAME: { MIN: 2, MAX: 100 },
  PHONE: { PATTERN: /^\+?[0-9\s\-().]{7,20}$/ },
  PAGE: { MIN: 1 },
  LIMIT: { MIN: 1, MAX: 100, DEFAULT: 20 },
} as const;
```

> These constants look identical in both projects and that is fine.
> They cannot be shared because the projects are deployed independently.

---

## Sanitization

- Sanitize HTML in rich text fields using `DOMPurify` (frontend) or `sanitize-html` (backend)
- Trim all string inputs before validation
- Normalize emails to lowercase before storing
- Strip non-printable characters from text inputs

---

## Security Validation Rules

- Never trust `Content-Type` header alone — validate body shape
- Validate all route params (`:id`, `:slug`) — reject unexpected characters
- Validate file uploads: type, size, extension (not just MIME type)
- Apply max-length on all string inputs to prevent buffer overflow attacks
- Rate-limit validation attempts (especially auth endpoints)

---

## Validation Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed.",
    "details": {
      "slug": "Slug must contain only lowercase letters, numbers, and hyphens.",
      "translations.0.title": "Title is required."
    }
  }
}
```
