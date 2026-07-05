# Coding Standards

## General Principles

- **SOLID** — Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion
- **DRY** — Don't Repeat Yourself
- **KISS** — Keep It Simple, Stupid
- **YAGNI** — You Aren't Gonna Need It

---

## TypeScript

### Strictness

`tsconfig.json` must include:
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true
  }
}
```

### Types

```typescript
// ✅ Prefer interfaces for object shapes
interface Course {
  id: string;
  slug: string;
  isPublished: boolean;
}

// ✅ Use type aliases for unions, intersections, function types
type CourseStatus = 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
type CourseHandler = (courseId: string) => Promise<void>;

// ✅ Infer from Zod or Prisma when possible
type CreateCourseDto = z.infer<typeof createCourseSchema>;
type CourseSelect = Prisma.CourseGetPayload<{ select: typeof courseSelectFields }>;

// ❌ Never use `any`
const data: any = ...; // FORBIDDEN unless explicitly justified with a comment

// ❌ Never use non-null assertion without a guard
const title = course.translation!.title; // FORBIDDEN
```

### Null Handling

```typescript
// ✅ Optional chaining
const title = course.translation?.title ?? 'Untitled';

// ✅ Nullish coalescing
const limit = filters.limit ?? 20;

// ✅ Type narrowing before access
if (!course) throw new AppError('COURSE_NOT_FOUND', 404);
return course.translation.title;
```

### Enums

Prefer `const` objects over TypeScript enums for better tree-shaking:

```typescript
// ✅ CORRECT
export const ApplicationStatus = {
  PENDING: 'PENDING',
  REVIEWED: 'REVIEWED',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
} as const;
export type ApplicationStatus = typeof ApplicationStatus[keyof typeof ApplicationStatus];

// Prisma enum — use Prisma's generated enum directly
import { ApplicationStatus } from '@prisma/client';
```

---

## File Organization

### One Export per File (default for feature components)

```typescript
// ✅ CourseCard.tsx — named export
export function CourseCard({ course }: CourseCardProps) { ... }

// ✅ Index re-exports the feature API
// features/courses/index.ts
export { CourseCard } from './components/CourseCard';
```

### Import Order (enforced by ESLint)

```typescript
// 1. Node built-ins
import path from 'path';

// 2. External packages
import { FastifyPluginAsync } from 'fastify';
import Joi from 'joi';

// 3. Internal packages (@/...)
import { AppError } from '@/utils/app-error';
import type { Course } from '@/types';

// 4. Relative imports
import { CourseRepository } from '../repositories/course.repository';
```

---

## Functions

```typescript
// ✅ Descriptive names — verb + noun
async function findPublishedCoursesByCategory(categoryId: string, locale: Locale) {}
function buildCourseFilterWhere(filters: CourseFilters): Prisma.CourseWhereInput {}

// ✅ Single responsibility — one thing per function
// ❌ Don't mix data fetching, transformation, and formatting in one function

// ✅ Max function length: ~40 lines (if more, extract helpers)
// ✅ Max parameters: 3 (if more, use an options object)

// ❌ WRONG
async function getCourses(page, limit, locale, categoryId, search, sort, order) {}

// ✅ CORRECT
async function getCourses(filters: CourseFilters) {}
```

---

## Comments

```typescript
// ✅ Comment WHY, not WHAT
// Soft-delete instead of hard-delete to preserve audit trail
await prisma.course.update({ where: { id }, data: { deletedAt: new Date() } });

// ❌ Comment WHAT (self-documenting code is better)
// Update course deletedAt
await prisma.course.update({ where: { id }, data: { deletedAt: new Date() } });

// ✅ JSDoc on all public functions
/**
 * Returns all published courses for the given category and locale.
 * Excludes soft-deleted records.
 */
export async function findPublishedCourses(filters: CourseFilters): Promise<CourseListItem[]> {}
```

---

## Constants

```typescript
// ✅ Centralize in constants file — never magic numbers/strings inline
// constants/pagination.ts
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// ❌ WRONG — magic number
const courses = await repo.findAll({ limit: 20 });

// ✅ CORRECT
const courses = await repo.findAll({ limit: PAGINATION.DEFAULT_LIMIT });
```

---

## Async / Await

```typescript
// ✅ Always await promises — never fire and forget unless explicitly needed
await emailService.sendConfirmation(application);

// ✅ Parallel when independent
const [courses, total] = await Promise.all([
  repo.findAll(filters),
  repo.count(filters),
]);

// ✅ Handle errors at the right layer
// In service — throw AppError
// In controller — don't catch (let global handler handle it)
// In React component — use RTK Query error state
```

---

## Linting & Formatting

### ESLint Config (key rules)
- `@typescript-eslint/no-explicit-any` — error
- `@typescript-eslint/no-unused-vars` — error
- `@typescript-eslint/consistent-type-imports` — error
- `import/order` — error (enforces import order above)
- `no-console` — error (use logger)
- `jsx-a11y/*` — error

### Prettier Config
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100
}
```

Format on save is required in VS Code settings.

---

## Git Commit Convention (Conventional Commits)

```
<type>(<scope>): <description>

feat(courses): add multilingual slug generation
fix(auth): correct refresh token rotation logic
refactor(repository): extract pagination helper
test(courses): add service unit tests
docs(api-standards): clarify pagination params
chore(deps): upgrade prisma to 5.x
```

Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`, `style`, `ci`
