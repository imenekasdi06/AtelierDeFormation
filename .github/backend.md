# Backend Guidelines

## Framework

- **Fastify 5.10.0** with TypeScript in strict mode.
- All routes registered as Fastify plugins (encapsulated scope).
- Plugin-per-domain: one file per resource group.
- **Self-contained project** (`ecole-api/`) — zero imports from the frontend project.
- Validation: **Zod v4** (same library as frontend but schemas are independently defined).
- Logging: **Pino** (Fastify built-in) — no Winston.
- No Docker, no background queues, no daemons (shared hosting constraints).

## Layer Responsibilities

### Route Plugin
- Registers route path, HTTP method, Joi schema, and auth hook.
- Calls controller method only.
- Zero business logic.

```typescript
// ✅ CORRECT
export const courseRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', {
    schema: { querystring: getCourseListSchema },
    preHandler: [fastify.authenticate],
  }, courseController.list);

  fastify.post('/', {
    schema: { body: createCourseSchema },
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
  }, courseController.create);
};
```

### Controller
- Extracts validated request data.
- Calls one or more services.
- Maps result to response DTO.
- No business logic, no direct repository/Prisma access.

```typescript
// ✅ CORRECT
export const courseController = {
  list: async (request: FastifyRequest<{ Querystring: CourseFilters }>, reply: FastifyReply) => {
    const result = await courseService.findAll(request.query);
    return reply.send(ApiResponse.success(result));
  },

  create: async (request: FastifyRequest<{ Body: CreateCourseDto }>, reply: FastifyReply) => {
    const course = await courseService.create(request.body);
    return reply.status(201).send(ApiResponse.success(course));
  },
};
```

### Service
- All business logic lives here.
- Calls repositories for data; calls other services for cross-domain orchestration.
- Uses `prisma.$transaction()` for multi-table operations.
- Throws `AppError` for known failures.

```typescript
// ✅ CORRECT
export class CourseService {
  constructor(
    private readonly courseRepo: CourseRepository,
    private readonly sessionRepo: SessionRepository,
  ) {}

  async create(dto: CreateCourseDto): Promise<Course> {
    const existing = await this.courseRepo.findBySlug(dto.slug);
    if (existing) {
      throw new AppError('COURSE_SLUG_TAKEN', 409);
    }
    return this.courseRepo.create(dto);
  }

  async deleteWithSessions(courseId: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await this.sessionRepo.deleteByCourseId(courseId, tx);
      await this.courseRepo.delete(courseId, tx);
    });
  }
}
```

### Repository
- **Only place** where Prisma queries are written.
- Always selects only required fields.
- Never exposes Prisma types directly — return mapped DTOs or typed projections.
- Accepts optional `tx` (transaction client) for transactional operations.

```typescript
// ✅ CORRECT
export class CourseRepository {
  async findAll(filters: CourseFilters): Promise<PaginatedResult<CourseListItem>> {
    const [items, total] = await Promise.all([
      prisma.course.findMany({
        where: buildCourseWhere(filters),
        select: {
          id: true,
          slug: true,
          translations: {
            where: { locale: filters.locale },
            select: { title: true, description: true },
          },
          category: { select: { id: true, name: true } },
          _count: { select: { sessions: true } },
        },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.course.count({ where: buildCourseWhere(filters) }),
    ]);

    return { items, total, page: filters.page, limit: filters.limit };
  }

  async create(data: CreateCourseDto, tx?: PrismaTransaction): Promise<Course> {
    const client = tx ?? prisma;
    return client.course.create({ data });
  }
}
```

## Validation

- All route inputs validated with **Zod v4** schemas.
- Schema files co-located in `schemas/` directory, one per domain.
- Use `fastify-type-provider-zod` to integrate Zod with Fastify's type system.
- Validation errors return HTTP 400 with field-level messages.

```typescript
import * as z from 'zod';

// schemas/course.schema.ts
export const createCourseSchema = z.object({
  slug: z.string()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  translations: z.array(z.object({
    locale: z.enum(['fr', 'ar', 'kab', 'en']),
    title: z.string().min(2).max(200),
    description: z.string().min(10).max(5000),
  })).min(1),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  durationHours: z.number().int().min(1).max(1000).optional(),
  isPublished: z.boolean().default(false),
});

export type CreateCourseDto = z.infer<typeof createCourseSchema>;
```

> Zod schemas in `ecole-api/` are **independent** from those in `ecole-web/`.
> They may look similar — that is expected and acceptable duplication.

## Authentication & Authorization

```typescript
// Authenticate: verify JWT, attach user to request
fastify.decorate('authenticate', authenticate);

// Authorize: check role
fastify.decorate('requireRole', requireRole);

// Usage in routes
preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')]
```

JWT Strategy:
- Access token: 15 min expiry, stored in HTTP-only cookie or Authorization header
- Refresh token: 7 day expiry, stored in HTTP-only cookie, rotated on use
- Token revocation via refresh token table (DB-backed blacklist)

## Error Handling

All errors flow through the centralized Fastify error handler. See `.github/error-handling.md`.

```typescript
// ✅ Throw typed errors in services
throw new AppError('COURSE_NOT_FOUND', 404);

// ✅ Fastify catches and formats
{
  "success": false,
  "error": {
    "code": "COURSE_NOT_FOUND",
    "message": "The requested course was not found."
  }
}
```

## Response Envelope

All responses use a consistent envelope:

```typescript
// Success
{ "success": true, "data": { ... } }

// Paginated
{ "success": true, "data": { "items": [...], "total": 100, "page": 1, "limit": 20 } }

// Error
{ "success": false, "error": { "code": "...", "message": "..." } }

// Validation error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "details": { "field": "message" } } }
```

## Plugin Registration Order

```typescript
// 1. Core plugins (env, db)
await fastify.register(configPlugin);
await fastify.register(prismaPlugin);

// 2. Security plugins
await fastify.register(corsPlugin);
await fastify.register(helmetPlugin);
await fastify.register(rateLimitPlugin);

// 3. Auth
await fastify.register(authPlugin);

// 4. Swagger (dev/staging only)
if (env !== 'production') await fastify.register(swaggerPlugin);

// 5. Routes
await fastify.register(courseRoutes, { prefix: '/api/v1/courses' });
await fastify.register(sessionRoutes, { prefix: '/api/v1/sessions' });
```

## Environment Configuration

- All config loaded from environment variables via `config/env.ts`.
- Use `envalid` or `zod` to validate env vars at startup — crash fast on misconfiguration.
- Never use `process.env` directly in application code; always import from config module.

```typescript
// config/env.ts
export const env = {
  DATABASE_URL: process.env.DATABASE_URL!,
  JWT_SECRET: process.env.JWT_SECRET!,
  // ...
};
```

## Logging

Use **Pino** (Fastify built-in) exclusively. See `.github/logging.md`.

```typescript
// ✅ CORRECT — use request-scoped logger
request.log.info('Course created', { courseId: course.id, userId: request.user.id });

// ✅ CORRECT — app-level logger for outside request context
fastify.log.error('Startup failed', { error: err.message });

// ❌ WRONG
console.log('Course created');
```

## File Structure

```
ecole-api/
├── src/
│   ├── routes/
│   │   ├── course.routes.ts
│   │   ├── session.routes.ts
│   │   ├── trainer.routes.ts
│   │   ├── application.routes.ts
│   │   └── auth.routes.ts
│   ├── controllers/
│   │   ├── course.controller.ts
│   │   └── ...
│   ├── services/
│   │   ├── course.service.ts
│   │   └── ...
│   ├── repositories/
│   │   ├── course.repository.ts
│   │   └── ...
│   ├── schemas/                    ← Zod v4 schemas (independent from frontend)
│   │   ├── course.schema.ts
│   │   └── ...
│   ├── plugins/
│   │   ├── prisma.plugin.ts
│   │   ├── swagger.plugin.ts
│   │   ├── cors.plugin.ts
│   │   └── zod-type-provider.plugin.ts
│   ├── utils/
│   │   ├── app-error.ts
│   │   ├── api-response.ts
│   │   ├── pagination.ts
│   │   └── slug.ts
│   ├── config/
│   │   ├── env.ts                  ← Validated env vars (crash-fast on missing)
│   │   └── error-codes.ts          ← Error code registry
│   └── types/
│       ├── fastify.d.ts            ← Augment FastifyInstance
│       └── index.ts                ← Local types only
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── logs/                           ← Pino log files (git-ignored)
├── .env                            ← Git-ignored
├── .env.example                    ← Committed, no real values
├── tsconfig.json
└── package.json                    ← Self-contained, no workspace
```
