# Anti-Patterns

This document catalogs patterns that are **explicitly forbidden** in this codebase. Each anti-pattern includes the problem, the correct approach, and enforcement level.

---

## Separation Anti-Patterns

### ❌ Importing Across Projects
```typescript
// ❌ WRONG — ecole-web importing from ecole-api directory
import type { Course } from '../../ecole-api/src/types';
import { createCourseSchema } from '../../ecole-api/src/schemas/course.schema';

// ✅ CORRECT — define types locally in each project
// ecole-web/types/course.types.ts
export interface Course {
  id: string;
  slug: string;
  // ... mirrors the API response shape, defined independently
}
```

### ❌ Using Joi in the Backend (use Zod v4)
```typescript
// ❌ WRONG — Joi is not in this stack
import Joi from 'joi';
const schema = Joi.object({ slug: Joi.string().required() });

// ✅ CORRECT — Zod v4 everywhere
import * as z from 'zod';
const schema = z.object({ slug: z.string().min(3) });
```

### ❌ Using Winston in the Backend (use Pino)
```typescript
// ❌ WRONG
import winston from 'winston';
const logger = winston.createLogger({...});

// ✅ CORRECT — use Fastify's built-in Pino
request.log.info({ courseId }, 'Course created');
fastify.log.error({ err }, 'Startup error');
```

---

## Architecture Anti-Patterns

### ❌ Prisma Outside Repositories
```typescript
// ❌ WRONG — Prisma in a service
export class CourseService {
  async create(dto: CreateCourseDto) {
    return prisma.course.create({ data: dto }); // FORBIDDEN
  }
}

// ✅ CORRECT — delegate to repository
export class CourseService {
  constructor(private readonly courseRepo: CourseRepository) {}
  async create(dto: CreateCourseDto) {
    return this.courseRepo.create(dto);
  }
}
```

### ❌ Business Logic in Controllers
```typescript
// ❌ WRONG — business logic in controller
const create = async (req, reply) => {
  const existing = await prisma.course.findUnique({ where: { slug: req.body.slug } });
  if (existing) return reply.status(409).send({ error: 'Slug taken' });
  const course = await prisma.course.create({ data: req.body });
  return reply.send(course);
};

// ✅ CORRECT — controller only orchestrates
const create = async (req, reply) => {
  const course = await courseService.create(req.body); // throws AppError on conflict
  return reply.status(201).send(ApiResponse.created(course));
};
```

### ❌ Fetch/Axios in React Components
```tsx
// ❌ WRONG
export function CourseList() {
  const [courses, setCourses] = useState([]);
  useEffect(() => {
    fetch('/api/v1/courses').then(r => r.json()).then(setCourses);
  }, []);
}

// ✅ CORRECT — use RTK Query via hook
export function CourseList() {
  const { courses, isLoading, isError } = useCourseList({ locale: 'fr', page: 1 });
}
```

### ❌ Business Logic in Pages
```tsx
// ❌ WRONG
export default function CoursesPage() {
  const courses = useCourseList();
  const filtered = courses.filter(c => c.isPublished && c.categoryId === selectedCat);
  return <div>{filtered.map(c => <div key={c.id}>{c.title}</div>)}</div>;
}

// ✅ CORRECT — delegate to feature
export default function CoursesPage() {
  return <CourseListFeature />;
}
```

---

## Database Anti-Patterns

### ❌ N+1 Queries
```typescript
// ❌ WRONG — N+1
const sessions = await prisma.session.findMany();
for (const session of sessions) {
  session.course = await prisma.course.findUnique({ where: { id: session.courseId } });
  session.trainer = await prisma.trainer.findUnique({ where: { id: session.trainerId } });
}

// ✅ CORRECT — single query with include
const sessions = await prisma.session.findMany({
  include: {
    course: { select: { id: true, slug: true } },
    trainer: { select: { id: true } },
  },
});
```

### ❌ SELECT *
```typescript
// ❌ WRONG — over-fetches everything
const courses = await prisma.course.findMany();

// ✅ CORRECT — select only needed fields
const courses = await prisma.course.findMany({
  select: { id: true, slug: true, translations: { where: { locale } } },
});
```

### ❌ Multi-Table Mutations Without Transactions
```typescript
// ❌ WRONG — partial failure leaves inconsistent state
await prisma.enrollment.create({ data: { applicationId, groupId } });
await prisma.application.update({ where: { id: applicationId }, data: { status: 'ACCEPTED' } });

// ✅ CORRECT — atomic transaction
await prisma.$transaction(async (tx) => {
  await tx.enrollment.create({ data: { applicationId, groupId } });
  await tx.application.update({ where: { id: applicationId }, data: { status: 'ACCEPTED' } });
});
```

---

## Error Handling Anti-Patterns

### ❌ Generic Error Messages
```typescript
// ❌ WRONG
throw new Error('Something went wrong');
reply.send({ error: 'Error occurred' });

// ✅ CORRECT
throw new AppError('COURSE_NOT_FOUND', 404);
```

### ❌ Exposing Internal Errors
```typescript
// ❌ WRONG — leaks Prisma/SQL details
catch (err) {
  return reply.status(500).send({ error: err.message }); // may expose DB schema
}

// ✅ CORRECT — log internally, send generic client message
catch (err) {
  logger.error('Unexpected error', { error: err.message, stack: err.stack });
  return reply.status(500).send({ success: false, error: { code: 'INTERNAL_SERVER_ERROR' } });
}
```

### ❌ Missing Async States
```tsx
// ❌ WRONG — crashes if data is undefined, hangs if loading
export function CourseList() {
  const { courses } = useCourseList();
  return <>{courses.map(c => <CourseCard key={c.id} course={c} />)}</>;
}

// ✅ CORRECT
export function CourseList() {
  const { courses, isLoading, isError } = useCourseList();
  if (isLoading) return <CourseListSkeleton />;
  if (isError) return <ErrorState />;
  if (!courses.length) return <EmptyState />;
  return <>{courses.map(c => <CourseCard key={c.id} course={c} />)}</>;
}
```

---

## TypeScript Anti-Patterns

### ❌ Using `any`
```typescript
// ❌ WRONG
const handleResponse = (data: any) => data.items;

// ✅ CORRECT
const handleResponse = <T>(data: PaginatedResponse<T>) => data.items;
```

### ❌ Non-Null Assertion Without Guard
```typescript
// ❌ WRONG — crashes if translation is null
const title = course.translation!.title;

// ✅ CORRECT — guard or optional chain
if (!course.translation) throw new AppError('TRANSLATION_MISSING', 500);
const title = course.translation.title;
```

---

## i18n Anti-Patterns

### ❌ Hardcoded User-Facing Strings
```tsx
// ❌ WRONG
<Button>Créer une formation</Button>
toast.success('Formation créée avec succès');

// ✅ CORRECT
<Button>{t('courses.form.submit')}</Button>
toast.success(t('courses.form.success'));
```

### ❌ Missing Translation Keys
```typescript
// ❌ WRONG — adding key to fr/ only
// messages/fr/courses.json: { "newFeature": "Nouvelle fonctionnalité" }

// ✅ CORRECT — add to all 4 locale files
// messages/fr/courses.json, messages/ar/courses.json, messages/kab/courses.json, messages/en/courses.json
```

### ❌ Missing Business Constraint Enforcement
```typescript
// ❌ WRONG — accepting any status transition
export class ApplicationService {
  async updateStatus(id: string, newStatus: ApplicationStatus) {
    return this.repo.update(id, { status: newStatus }); // no transition validation!
  }
}

// ✅ CORRECT — enforce constraint AC-03 from constraints.md
export class ApplicationService {
  private readonly VALID_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
    PENDING: ['REVIEWED'],
    REVIEWED: ['ACCEPTED', 'REJECTED'],
    ACCEPTED: [],
    REJECTED: [],
  };

  async updateStatus(id: string, newStatus: ApplicationStatus) {
    const application = await this.repo.findById(id);
    if (!application) throw new AppError('APPLICATION_NOT_FOUND', 404);

    if (!this.VALID_TRANSITIONS[application.status].includes(newStatus)) {
      throw new AppError('INVALID_STATUS_TRANSITION', 422);
    }
    return this.repo.update(id, { status: newStatus });
  }
}
```

---

## Security Anti-Patterns

### ❌ Logging Sensitive Data
```typescript
// ❌ WRONG
logger.info('Login attempt', { email, password }); // FORBIDDEN
logger.debug('Token generated', { token }); // FORBIDDEN

// ✅ CORRECT
logger.info('Login attempt', { email: maskedEmail(email) });
logger.debug('Token generated', { userId });
```

### ❌ Secrets in Code
```typescript
// ❌ WRONG
const JWT_SECRET = 'mysupersecret123';

// ✅ CORRECT
const JWT_SECRET = process.env.JWT_SECRET!; // validated at startup
```

### ❌ `console.log` in Production
```typescript
// ❌ WRONG
console.log('Course created:', course);

// ✅ CORRECT
logger.info('Course created', { courseId: course.id });
```

---

## Performance Anti-Patterns

### ❌ Raw `<img>` Tags
```tsx
// ❌ WRONG
<img src={trainer.photo} alt={trainer.name} />

// ✅ CORRECT
<Image src={trainer.photo} alt={trainer.name} width={200} height={200} />
```

### ❌ Google Fonts CDN Import
```html
<!-- ❌ WRONG — blocks render, CLS risk -->
<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet" />

<!-- ✅ CORRECT — use next/font -->
```

### ❌ Blocking Parallel Operations
```typescript
// ❌ WRONG — sequential when parallel is possible
const items = await repo.findAll(filters);
const total = await repo.count(filters);

// ✅ CORRECT — parallel
const [items, total] = await Promise.all([repo.findAll(filters), repo.count(filters)]);
```
