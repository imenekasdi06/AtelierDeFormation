# Module Template

This template defines the canonical structure for a complete backend + frontend module.

Replace `{Feature}` with the module name (e.g., `Course`, `Trainer`, `Application`).
Replace `{feature}` with the lowercase camelCase equivalent (e.g., `course`, `trainer`, `application`).

---

## Backend Module Structure

```
api/src/
├── routes/
│   └── {feature}.routes.ts
├── controllers/
│   └── {feature}.controller.ts
├── services/
│   └── {feature}.service.ts
├── repositories/
│   └── {feature}.repository.ts
├── schemas/
│   └── {feature}.schema.ts
└── dtos/
    └── {feature}.dto.ts
```

### `{feature}.dto.ts`

```typescript
/**
 * Data Transfer Objects for the {Feature} module.
 * Used to define the shape of data flowing in and out of the API.
 */

export interface Create{Feature}Dto {
  // Input fields for creation
}

export interface Update{Feature}Dto {
  // Partial update fields
}

export interface {Feature}ResponseDto {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  // Response-safe fields only (no passwords, no internal fields)
}

export interface {Feature}ListItemDto {
  // Reduced set of fields for list views
}

export interface {Feature}FiltersDto {
  page: number;
  limit: number;
  locale: 'fr' | 'ar' | 'kab' | 'en';
  // other filter fields
}
```

### `{feature}.schema.ts`

```typescript
import Joi from 'joi';
import { VALIDATION } from '../config/constants';

export const create{Feature}Schema = Joi.object({
  // Required fields with messages
}).options({ abortEarly: false });

export const update{Feature}Schema = create{Feature}Schema.fork(
  ['requiredField1', 'requiredField2'],
  (f) => f.optional()
);

export const {feature}FiltersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(VALIDATION.LIMIT.MAX).default(VALIDATION.LIMIT.DEFAULT),
  locale: Joi.string().valid('fr', 'ar', 'kab', 'en').default('fr'),
});
```

### `{feature}.repository.ts`

```typescript
import { prisma } from '../plugins/prisma.plugin';
import type { PrismaTransaction } from '../types';
import type { {Feature}FiltersDto, Create{Feature}Dto, Update{Feature}Dto } from '../dtos/{feature}.dto';
import type { PaginatedResult } from '../types/pagination.types';

/**
 * Data access layer for {Feature}.
 * All Prisma queries for this entity live exclusively here.
 */
export class {Feature}Repository {
  async findAll(filters: {Feature}FiltersDto): Promise<PaginatedResult<{Feature}ListItem>> {
    const where = this.buildWhere(filters);

    const [items, total] = await Promise.all([
      prisma.{feature}.findMany({
        where,
        select: { /* minimal required fields */ },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.{feature}.count({ where }),
    ]);

    return { items, total, page: filters.page, limit: filters.limit };
  }

  async findById(id: string): Promise<{Feature}Detail | null> {
    return prisma.{feature}.findFirst({
      where: { id, deletedAt: null },
      select: { /* full detail fields */ },
    });
  }

  async create(data: Create{Feature}Dto, tx?: PrismaTransaction) {
    return (tx ?? prisma).{feature}.create({ data });
  }

  async update(id: string, data: Update{Feature}Dto, tx?: PrismaTransaction) {
    return (tx ?? prisma).{feature}.update({ where: { id }, data });
  }

  async softDelete(id: string, tx?: PrismaTransaction) {
    await (tx ?? prisma).{feature}.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async existsById(id: string): Promise<boolean> {
    const count = await prisma.{feature}.count({ where: { id, deletedAt: null } });
    return count > 0;
  }

  private buildWhere(filters: {Feature}FiltersDto) {
    return {
      deletedAt: null,
      // ...dynamic filter conditions
    };
  }
}
```

### `{feature}.service.ts`

```typescript
import { AppError } from '../utils/app-error';
import { {Feature}Repository } from '../repositories/{feature}.repository';
import { logger } from '../utils/logger';

/**
 * Business logic for the {Feature} module.
 */
export class {Feature}Service {
  constructor(private readonly repo: {Feature}Repository) {}

  async findAll(filters: {Feature}FiltersDto) {
    return this.repo.findAll(filters);
  }

  async findById(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new AppError('{FEATURE}_NOT_FOUND', 404);
    return item;
  }

  async create(dto: Create{Feature}Dto, requestId?: string) {
    // Apply business rules here
    const result = await this.repo.create(dto);
    logger.info('{Feature} created', { {feature}Id: result.id, requestId });
    return result;
  }

  async update(id: string, dto: Update{Feature}Dto, requestId?: string) {
    await this.findById(id); // ensures existence
    const result = await this.repo.update(id, dto);
    logger.info('{Feature} updated', { {feature}Id: id, requestId });
    return result;
  }

  async delete(id: string, requestId?: string) {
    await this.findById(id); // ensures existence
    await this.repo.softDelete(id);
    logger.info('{Feature} deleted', { {feature}Id: id, requestId });
  }
}
```

### `{feature}.controller.ts`

```typescript
import type { FastifyRequest, FastifyReply } from 'fastify';
import { {feature}Service } from '../services/{feature}.service';
import { ApiResponse } from '../utils/api-response';
import type { {Feature}FiltersDto, Create{Feature}Dto, Update{Feature}Dto } from '../dtos/{feature}.dto';

/**
 * HTTP request handlers for the {Feature} module.
 * Delegates all business logic to {Feature}Service.
 */
export const {feature}Controller = {
  list: async (
    req: FastifyRequest<{ Querystring: {Feature}FiltersDto }>,
    reply: FastifyReply,
  ) => {
    const result = await {feature}Service.findAll(req.query);
    return reply.send(ApiResponse.paginated(result.items, result.total, result.page, result.limit));
  },

  getById: async (
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const item = await {feature}Service.findById(req.params.id);
    return reply.send(ApiResponse.success(item));
  },

  create: async (
    req: FastifyRequest<{ Body: Create{Feature}Dto }>,
    reply: FastifyReply,
  ) => {
    const item = await {feature}Service.create(req.body, req.id);
    return reply.status(201).send(ApiResponse.created(item));
  },

  update: async (
    req: FastifyRequest<{ Params: { id: string }; Body: Update{Feature}Dto }>,
    reply: FastifyReply,
  ) => {
    const item = await {feature}Service.update(req.params.id, req.body, req.id);
    return reply.send(ApiResponse.success(item));
  },

  delete: async (
    req: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    await {feature}Service.delete(req.params.id, req.id);
    return reply.status(204).send();
  },
};
```

### `{feature}.routes.ts`

```typescript
import type { FastifyPluginAsync } from 'fastify';
import { {feature}Controller } from '../controllers/{feature}.controller';
import { create{Feature}Schema, update{Feature}Schema, {feature}FiltersSchema } from '../schemas/{feature}.schema';

/**
 * Route definitions for the {Feature} module.
 * Handles: validation, auth, route registration only.
 */
export const {feature}Routes: FastifyPluginAsync = async (fastify) => {
  // Public endpoints
  fastify.get('/', {
    schema: { querystring: {feature}FiltersSchema },
  }, {feature}Controller.list);

  fastify.get('/:id', {}, {feature}Controller.getById);

  // Protected endpoints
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

---

## Frontend Module Structure

```
features/{feature}s/
├── components/
│   ├── {Feature}List.tsx
│   ├── {Feature}Card.tsx
│   ├── {Feature}Detail.tsx
│   ├── {Feature}Form.tsx
│   ├── {Feature}Filters.tsx
│   ├── {Feature}ListSkeleton.tsx
│   └── {Feature}EmptyState.tsx
├── hooks/
│   ├── use{Feature}List.ts
│   ├── use{Feature}Detail.ts
│   └── use{Feature}Form.ts
├── schemas/
│   └── {feature}.schema.ts
├── types/
│   └── {feature}.types.ts
└── index.ts
```

### `index.ts` (Public API)

```typescript
// Public exports — consumers import only from this file
export { {Feature}List } from './components/{Feature}List';
export { {Feature}Card } from './components/{Feature}Card';
export { {Feature}Form } from './components/{Feature}Form';
export { use{Feature}List } from './hooks/use{Feature}List';
export { use{Feature}Detail } from './hooks/use{Feature}Detail';
export type { {Feature}, {Feature}Filters } from './types/{feature}.types';
```
