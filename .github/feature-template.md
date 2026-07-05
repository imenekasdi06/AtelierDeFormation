# Feature Template

Use this template when implementing any new feature. Follow each step in order.

---

## Step 0: Pre-Implementation Analysis

Before writing any code, answer these questions:

1. **Does a similar feature already exist?** Search the codebase.
2. **Can I reuse an existing service, hook, component, or repository?**
3. **What are the database entities involved?**
4. **What are the API endpoints needed?**
5. **What validation rules apply?**
6. **What error cases must be handled?**
7. **What i18n keys are needed?**
8. **What tests are required?**

---

## Step 1: Database (if new entities)

### 1a. Update Prisma Schema

Add new model(s) to `prisma/schema.prisma` following `database.md` conventions:
- Audit fields (`id`, `createdAt`, `updatedAt`, `deletedAt?`)
- FK indexes
- Translation tables for multilingual content

### 1b. Create Migration

```bash
npx prisma migrate dev --name add_{feature_name}
npx prisma generate
```

---

## Step 2: Backend

### 2a. DTOs (`api/src/dtos/{feature}.dto.ts`)

```typescript
export interface Create{Feature}Dto {
  // ...
}

export interface Update{Feature}Dto {
  // ...
}

export interface {Feature}ResponseDto {
  id: string;
  // ... only fields needed by the client
}
```

### 2b. Zod Schemas (`ecole-api/src/schemas/{feature}.schema.ts`)

```typescript
import * as z from 'zod';

export const create{Feature}Schema = z.object({
  // field: z.type().refinements()
});

export type Create{Feature}Dto = z.infer<typeof create{Feature}Schema>;

export const update{Feature}Schema = create{Feature}Schema.partial();
export type Update{Feature}Dto = z.infer<typeof update{Feature}Schema>;

export const {feature}FiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  locale: z.enum(['fr', 'ar', 'kab', 'en']).default('fr'),
  // other filters...
});
export type {Feature}Filters = z.infer<typeof {feature}FiltersSchema>;
```

> **These schemas are in `ecole-api/` only.** Frontend defines its own Zod schemas independently.

### 2c. Repository (`api/src/repositories/{feature}.repository.ts`)

```typescript
import { prisma } from '../plugins/prisma.plugin';
import type { PrismaTransaction } from '../types';

export class {Feature}Repository {
  async findAll(filters: {Feature}Filters): Promise<PaginatedResult<{Feature}ListItem>> {
    const where = build{Feature}Where(filters);
    const [items, total] = await Promise.all([
      prisma.{feature}.findMany({
        where,
        select: { /* only required fields */ },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.{feature}.count({ where }),
    ]);
    return { items, total, page: filters.page, limit: filters.limit };
  }

  async findById(id: string): Promise<{Feature} | null> {
    return prisma.{feature}.findFirst({
      where: { id, deletedAt: null },
      select: { /* ... */ },
    });
  }

  async create(data: Create{Feature}Dto, tx?: PrismaTransaction): Promise<{Feature}> {
    const client = tx ?? prisma;
    return client.{feature}.create({ data });
  }

  async update(id: string, data: Update{Feature}Dto, tx?: PrismaTransaction): Promise<{Feature}> {
    const client = tx ?? prisma;
    return client.{feature}.update({ where: { id }, data });
  }

  async softDelete(id: string, tx?: PrismaTransaction): Promise<void> {
    const client = tx ?? prisma;
    await client.{feature}.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
```

### 2d. Service (`api/src/services/{feature}.service.ts`)

```typescript
import { AppError } from '../utils/app-error';
import { {Feature}Repository } from '../repositories/{feature}.repository';

export class {Feature}Service {
  constructor(private readonly repo: {Feature}Repository) {}

  async findAll(filters: {Feature}Filters) {
    return this.repo.findAll(filters);
  }

  async findById(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new AppError('{FEATURE}_NOT_FOUND', 404);
    return item;
  }

  async create(dto: Create{Feature}Dto) {
    // business rule checks
    return this.repo.create(dto);
  }

  async update(id: string, dto: Update{Feature}Dto) {
    await this.findById(id); // throws if not found
    return this.repo.update(id, dto);
  }

  async delete(id: string) {
    await this.findById(id); // throws if not found
    await this.repo.softDelete(id);
  }
}
```

### 2e. Controller (`api/src/controllers/{feature}.controller.ts`)

```typescript
export const {feature}Controller = {
  list: async (req, reply) => {
    const result = await {feature}Service.findAll(req.query);
    return reply.send(ApiResponse.paginated(result.items, result.total, result.page, result.limit));
  },
  getById: async (req, reply) => {
    const item = await {feature}Service.findById(req.params.id);
    return reply.send(ApiResponse.success(item));
  },
  create: async (req, reply) => {
    const item = await {feature}Service.create(req.body);
    return reply.status(201).send(ApiResponse.created(item));
  },
  update: async (req, reply) => {
    const item = await {feature}Service.update(req.params.id, req.body);
    return reply.send(ApiResponse.success(item));
  },
  delete: async (req, reply) => {
    await {feature}Service.delete(req.params.id);
    return reply.status(204).send();
  },
};
```

### 2f. Routes (`ecole-api/src/routes/{feature}.routes.ts`)

```typescript
export const {feature}Routes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', {
    schema: { querystring: {feature}FiltersSchema },
  }, {feature}Controller.list);

  fastify.get('/:id', {}, {feature}Controller.getById);

  fastify.post('/', {
    schema: { body: create{Feature}Schema },
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
  }, {feature}Controller.create);

  fastify.patch('/:id', {
    schema: { body: update{Feature}Schema },
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
  }, {feature}Controller.update);

  fastify.delete('/:id', {
    preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')],
  }, {feature}Controller.delete);
};
```

### 2g. Register Error Code

In `ecole-api/src/config/error-codes.ts`:
```typescript
{FEATURE}_NOT_FOUND: { code: '{FEATURE}_NOT_FOUND', status: 404 },
```

---

## Step 3: Frontend

### 3a. Types (`features/{feature}/types/{feature}.types.ts`)

```typescript
export interface {Feature} {
  id: string;
  // ...
}

export interface {Feature}Filters {
  locale: Locale;
  page: number;
  limit: number;
  // ...
}
```

### 3b. RTK Query Slice (`ecole-web/store/api/{feature}s-api.ts`)

```typescript
export const {feature}sApi = createApi({
  reducerPath: '{feature}sApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1' }),
  tagTypes: ['{Feature}'],
  endpoints: (builder) => ({
    get{Feature}s: builder.query<PaginatedResponse<{Feature}>, {Feature}Filters>({
      query: (filters) => ({ url: '/{feature}s', params: filters }),
      providesTags: ['{Feature}'],
    }),
    get{Feature}ById: builder.query<{Feature}, string>({
      query: (id) => `/{feature}s/${id}`,
      providesTags: (_, __, id) => [{ type: '{Feature}', id }],
    }),
    create{Feature}: builder.mutation<{Feature}, Create{Feature}Dto>({
      query: (body) => ({ url: '/{feature}s', method: 'POST', body }),
      invalidatesTags: ['{Feature}'],
    }),
    update{Feature}: builder.mutation<{Feature}, { id: string; data: Update{Feature}Dto }>({
      query: ({ id, data }) => ({ url: `/{feature}s/${id}`, method: 'PATCH', body: data }),
      invalidatesTags: (_, __, { id }) => [{ type: '{Feature}', id }, '{Feature}'],
    }),
    delete{Feature}: builder.mutation<void, string>({
      query: (id) => ({ url: `/{feature}s/${id}`, method: 'DELETE' }),
      invalidatesTags: ['{Feature}'],
    }),
  }),
});
```

### 3c. Zod Schema (`ecole-web/features/{feature}/schemas/{feature}.schema.ts`)

```typescript
import * as z from 'zod';  // Zod v4

export const create{Feature}Schema = z.object({ /* ... */ });
export type Create{Feature}FormValues = z.infer<typeof create{Feature}Schema>;
```

> **This schema is in `ecole-web/` only**, independent from the backend Zod schema.

### 3d. Hooks (`features/{feature}/hooks/`)

```typescript
// use{Feature}List.ts
export function use{Feature}List(filters: {Feature}Filters) {
  const { data, isLoading, isError, error } = useGet{Feature}sQuery(filters);
  return {
    items: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    isError,
    errorMessage: isError ? extractApiError(error) : null,
  };
}
```

### 3e. Components (`features/{feature}/components/`)

- `{Feature}List.tsx` — handles all async states
- `{Feature}Card.tsx` — presentational
- `{Feature}Detail.tsx` — detail view
- `{Feature}Form.tsx` — create/edit form
- `{Feature}ListSkeleton.tsx` — loading state

### 3f. i18n Keys

Add to `messages/{locale}/{feature}.json` for all 4 locales:
```json
{
  "{feature}": {
    "list": { "title": "...", "empty": "..." },
    "detail": { "title": "..." },
    "form": { "success": "...", "error": "..." }
  }
}
```

---

## Step 4: Tests

- Unit tests for service methods (happy + error paths)
- Integration tests for all new routes
- Component tests for key UI states
- Update E2E tests if user-facing flow changed

---

## Step 5: Documentation

- Swagger auto-generated from Joi schema — verify in dev
- Add JSDoc to all public service methods
- Update `roadmap.md` if feature closes a milestone
