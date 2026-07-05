# Naming Conventions

## Principle

Names must be **self-documenting**, **consistent**, and **unambiguous**. A reader should understand purpose from the name alone without reading the implementation.

---

## General Rules

| Convention | Applies To |
|---|---|
| `PascalCase` | Classes, interfaces, types, enums, React components, Prisma models |
| `camelCase` | Variables, functions, methods, object properties, hooks, instances |
| `kebab-case` | Files, directories, URL slugs, CSS classes |
| `SCREAMING_SNAKE_CASE` | Constants, enum values |
| `_prefix` | Private class members (when not using `#` private fields) |

---

## Files & Directories

```
# ✅ Files — kebab-case, descriptive
course.service.ts
course.repository.ts
course.controller.ts
course.routes.ts
course.schema.ts
course.dto.ts
create-course.schema.ts      ← Zod schema for form
use-course-list.ts           ← Hook (kebab-case file, camelCase export)
CourseCard.tsx               ← React component (PascalCase file)
CourseList.tsx
CourseListSkeleton.tsx

# ✅ Directories — kebab-case, plural for collections
features/courses/
features/course-applications/
components/ui/
hooks/
```

---

## Backend Naming

### Services
```typescript
class CourseService {}           // PascalCase + Service suffix
class ApplicationService {}
class EmailNotificationService {}
```

### Repositories
```typescript
class CourseRepository {}        // PascalCase + Repository suffix
class TrainerRepository {}
```

### Controllers
```typescript
const courseController = { ... } // camelCase + Controller suffix (object, not class)
```

### Route Plugins
```typescript
const courseRoutes: FastifyPluginAsync = ... // camelCase + Routes suffix
```

### Schemas (Joi)
```typescript
// camelCase + descriptive action + Schema
const createCourseSchema = Joi.object({...});
const updateCourseSchema = Joi.object({...});
const courseFiltersSchema = Joi.object({...});
```

### DTOs
```typescript
interface CreateCourseDto { ... }    // PascalCase + Dto suffix
interface UpdateCourseDto { ... }
interface CourseResponseDto { ... }
interface CourseListItemDto { ... }
```

### Methods

Use verb + noun patterns:

```typescript
// Repositories
findById(id: string)
findAll(filters: CourseFilters)
findBySlug(slug: string)
create(data: CreateCourseDto)
update(id: string, data: UpdateCourseDto)
delete(id: string)
softDelete(id: string)
count(filters: CourseFilters)
existsBySlug(slug: string)

// Services
createCourse(dto: CreateCourseDto)
updateCourse(id: string, dto: UpdateCourseDto)
deleteCourse(id: string)
publishCourse(id: string)
archiveCourse(id: string)
getCoursesByCategory(categoryId: string)

// Boolean methods
isSlugAvailable(slug: string): Promise<boolean>
hasActiveSession(courseId: string): Promise<boolean>
canEnroll(applicationId: string): Promise<boolean>
```

---

## Frontend Naming

### Components
```typescript
// PascalCase, describe the UI element
CourseCard.tsx
CourseList.tsx
CourseDetail.tsx
CourseForm.tsx
CourseListSkeleton.tsx    // Loading state component
CourseEmptyState.tsx      // Empty state component
CourseFilters.tsx
```

### Hooks
```typescript
// camelCase with `use` prefix, describe what it provides
useCourseList.ts
useCourseDetail.ts
useCourseForm.ts
useApplicationSubmit.ts
useLocalizedDate.ts
```

### RTK Query API Slices & Endpoints
```typescript
// File: courses-api.ts
// Slice: coursesApi
// Endpoints: getCourses, getCourseBySlug, createCourse, updateCourse, deleteCourse

export const coursesApi = createApi({ ... });
export const {
  useGetCoursesQuery,
  useGetCourseBySlugQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
} = coursesApi;
```

### Zustand Stores
```typescript
// camelCase with `use` prefix + Store suffix
useUIStore.ts     // sidebar, modals, theme
useAuthStore.ts   // current user, auth state (if not using RTK Query)
```

### Zod Schemas
```typescript
// camelCase + Schema suffix, co-located in features/schemas/
createCourseSchema
updateCourseSchema
applicationFormSchema
loginSchema
```

### Type/Interface Names
```typescript
// PascalCase — no I prefix required, but consistent within the project
interface Course { ... }
interface CourseFilters { ... }
interface PaginatedResponse<T> { ... }
type Locale = 'fr' | 'ar' | 'kab' | 'en';
type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
```

---

## Database Naming

| Object | Convention | Example |
|---|---|---|
| Table | PascalCase (Prisma `@@map` to snake_case) | `Course` → `courses` |
| Column | camelCase (Prisma `@map` to snake_case if needed) | `firstName` → `first_name` |
| FK | `{relation}Id` | `courseId` |
| Index | `{table}_{column(s)}_idx` | `course_slug_idx` |
| Enum | PascalCase | `ApplicationStatus` |
| Enum value | SCREAMING_SNAKE_CASE | `PENDING`, `ACCEPTED` |

---

## i18n Key Naming

```
{feature}.{section}.{element}[.{variant}]

Examples:
courses.list.title
courses.list.empty
courses.detail.enroll
courses.form.success
courses.form.fields.title.label
courses.form.fields.title.placeholder
validation.email.invalid
errors.unexpected
common.actions.save
common.actions.cancel
common.status.loading
```

---

## Constants

```typescript
// SCREAMING_SNAKE_CASE for values
export const MAX_FILE_SIZE_MB = 5;
export const SUPPORTED_LOCALES = ['fr', 'ar', 'kab', 'en'] as const;
export const DEFAULT_LOCALE = 'fr' as const;

// Grouped in namespaced objects
export const PAGINATION = { DEFAULT_LIMIT: 20, MAX_LIMIT: 100 } as const;
export const ROUTES = { COURSES: '/courses', TRAINERS: '/trainers' } as const;
```

---

## API Routes

```
/api/v1/courses                 ← collection
/api/v1/courses/:id             ← single resource
/api/v1/courses/:id/sessions    ← sub-collection
/api/v1/auth/login              ← action (exception to noun rule)
/api/v1/auth/refresh            ← action
/api/v1/auth/logout             ← action
```

- Lowercase, hyphen-separated
- Plural nouns for collections
- Verbs only for non-resource actions under `/auth`
