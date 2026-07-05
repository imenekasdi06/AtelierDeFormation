# Frontend Guidelines

## Framework & Routing

- Use **Next.js 16.2.10 App Router** exclusively. No Pages Router.
- All routes live under `app/[locale]/` to support i18n routing.
- Use **Server Components** by default; add `'use client'` only when necessary (event handlers, browser APIs, hooks).
- Prefer `generateStaticParams` + `revalidate` for public pages; dynamic rendering only for authenticated pages.
- Frontend is a **self-contained project** (`ecole-web/`) — zero imports from the API project.

## Component Architecture

### Hierarchy
```
app/[locale]/(public|admin)/page.tsx   ← Shell only, no logic
  └── features/<module>/<Module>.tsx   ← Feature root component
        ├── <Module>List.tsx
        ├── <Module>Card.tsx
        ├── <Module>Form.tsx
        └── <Module>Detail.tsx
```

### Rules
- Pages are **layout + feature mount points only**. Zero business logic.
- Features own their own state and data fetching.
- Components are **pure and presentational** wherever possible.
- Avoid prop drilling beyond 2 levels — use context or Zustand for deep sharing.
- Never co-locate API calls with render logic.

## Naming Conventions

| Artifact | Convention | Example |
|---|---|---|
| Components | PascalCase | `CourseCard.tsx` |
| Hooks | camelCase with `use` prefix | `useCourseList.ts` |
| Stores | camelCase with `Store` suffix | `useUIStore.ts` |
| API slices | camelCase with `Api` suffix | `coursesApi.ts` |
| Types/Interfaces | PascalCase with `I` prefix or none | `Course`, `ICourseFilters` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_COURSES_PER_PAGE` |
| i18n keys | dot.nested.path | `courses.list.empty` |

## State Management

### RTK Query (server state)
```typescript
// ✅ CORRECT — define once in api slice
export const coursesApi = createApi({
  reducerPath: 'coursesApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1' }),
  tagTypes: ['Course'],
  endpoints: (builder) => ({
    getCourses: builder.query<PaginatedResponse<Course>, CourseFilters>({
      query: (filters) => ({ url: '/courses', params: filters }),
      providesTags: ['Course'],
    }),
  }),
});

// ✅ CORRECT — use in hook, not in component
export function useCourseList(filters: CourseFilters) {
  const { data, isLoading, isError, error } = useGetCoursesQuery(filters);
  return { courses: data?.items ?? [], isLoading, isError, error };
}
```

### Zustand (UI state)
```typescript
// ✅ CORRECT — UI-only state
interface UIStore {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
```

## Forms

All forms use **React Hook Form 7.81.0** with **Zod v4** resolver:

```typescript
// features/courses/schemas/create-course.schema.ts
import * as z from 'zod';  // Zod v4: use namespace import
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
});

type FormValues = z.infer<typeof schema>;

export function CourseForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<FormValues>({ resolver: zodResolver(schema) });

  const [createCourse] = useCreateCourseMutation();

  const onSubmit = async (data: FormValues) => {
    await createCourse(data).unwrap();
    toast.success(t('courses.form.success'));
  };
}
```

## Async UI States

Every async view **must** implement all four states:

```tsx
// ✅ CORRECT
if (isLoading) return <CourseListSkeleton />;
if (isError)   return <ErrorState error={error} />;
if (!courses.length) return <EmptyState message={t('courses.list.empty')} />;
return <CourseList courses={courses} />;
```

## i18n

- Use `next-intl` with `useTranslations` hook.
- **Never hardcode strings** in components.
- Namespace translations per feature: `courses.*`, `trainers.*`, `applications.*`.
- Use `useFormatter` for dates, numbers, and currencies.

```tsx
// ✅ CORRECT
const t = useTranslations('courses');
return <h1>{t('list.title')}</h1>;

// ❌ WRONG
return <h1>Courses</h1>;
```

## Theming & Styling

- Use Tailwind CSS utility classes exclusively.
- Use `cn()` from `@/lib/utils` (clsx + tailwind-merge) for conditional classes.
- Use `next-themes` for dark/light mode — never hardcode color values.
- Use shadcn/ui components as base; extend via `className` prop, never override internals.
- Use CSS variables for design tokens defined in `globals.css`.

## Accessibility

- All interactive elements must be keyboard navigable.
- All images must have meaningful `alt` text or `aria-hidden="true"` if decorative.
- Use semantic HTML: `<main>`, `<nav>`, `<article>`, `<section>`, `<header>`, `<footer>`.
- Form inputs must have associated `<label>` elements.
- Error messages must be linked via `aria-describedby`.
- Focus management required on modal open/close.

## Performance

- Use `next/image` for all images — never `<img>` tags.
- Use `next/font` for all fonts — never `@import` from CDN.
- Lazy-load heavy feature components: `const HeavyComponent = dynamic(() => import(...))`.
- Memoize expensive computations with `useMemo`; stable callbacks with `useCallback`.
- Avoid prop changes that cause unnecessary re-renders.
- Use `loading="lazy"` on below-fold images.

## File Structure per Feature

```
features/
└── courses/
    ├── components/
    │   ├── CourseCard.tsx
    │   ├── CourseList.tsx
    │   ├── CourseDetail.tsx
    │   ├── CourseForm.tsx
    │   └── CourseListSkeleton.tsx
    ├── hooks/
    │   ├── useCourseList.ts
    │   ├── useCourseDetail.ts
    │   └── useCourseForm.ts
    ├── schemas/
    │   └── course.schema.ts      ← Zod v4 schema (frontend only)
    ├── types/
    │   └── course.types.ts       ← Local types, NOT imported from API project
    └── index.ts              ← Public API: re-exports only
```

> **Types in `ecole-web/` are defined locally.** They mirror the API response shape
> but are NOT imported from `ecole-api/`. This is intentional for shared hosting independence.

## Exports

- Each feature exposes a clean `index.ts` — no deep imports from outside the feature.

```typescript
// features/courses/index.ts
export { CourseList } from './components/CourseList';
export { useCourseList } from './hooks/useCourseList';
export type { Course } from './types/course.types';
```
