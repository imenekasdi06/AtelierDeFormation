# Error Handling

## Philosophy

- **Never expose internal details** to the client (stack traces, SQL errors, Prisma messages)
- **Always return a typed, user-friendly error** with a machine-readable code
- **Log everything internally** with full context for debugging
- **Fail fast** — validate at boundaries, throw early, handle at the edge

---

## AppError Class

All application errors are instances of `AppError`:

```typescript
// utils/app-error.ts
export class AppError extends Error {
  constructor(
    public readonly code: string,
    public readonly statusCode: number,
    message?: string,
    public readonly details?: Record<string, string>,
  ) {
    super(message ?? code);
    this.name = 'AppError';
  }
}
```

### Usage in Services

```typescript
// ✅ CORRECT
throw new AppError('COURSE_NOT_FOUND', 404);
throw new AppError('COURSE_SLUG_TAKEN', 409);
throw new AppError('VALIDATION_ERROR', 400, 'Validation failed.', {
  email: 'Must be a valid email address.',
});
```

---

## Error Code Registry

All error codes are centralized in `config/error-codes.ts`:

```typescript
export const ERROR_CODES = {
  // Auth
  UNAUTHORIZED: { code: 'UNAUTHORIZED', status: 401 },
  FORBIDDEN: { code: 'FORBIDDEN', status: 403 },
  INVALID_CREDENTIALS: { code: 'INVALID_CREDENTIALS', status: 401 },
  TOKEN_EXPIRED: { code: 'TOKEN_EXPIRED', status: 401 },
  REFRESH_TOKEN_INVALID: { code: 'REFRESH_TOKEN_INVALID', status: 401 },

  // Validation
  VALIDATION_ERROR: { code: 'VALIDATION_ERROR', status: 400 },

  // Generic
  NOT_FOUND: { code: 'NOT_FOUND', status: 404 },
  CONFLICT: { code: 'CONFLICT', status: 409 },
  INTERNAL_SERVER_ERROR: { code: 'INTERNAL_SERVER_ERROR', status: 500 },

  // Courses
  COURSE_NOT_FOUND: { code: 'COURSE_NOT_FOUND', status: 404 },
  COURSE_SLUG_TAKEN: { code: 'COURSE_SLUG_TAKEN', status: 409 },

  // Sessions
  SESSION_NOT_FOUND: { code: 'SESSION_NOT_FOUND', status: 404 },
  SESSION_FULL: { code: 'SESSION_FULL', status: 422 },

  // Applications
  APPLICATION_NOT_FOUND: { code: 'APPLICATION_NOT_FOUND', status: 404 },
  APPLICATION_ALREADY_EXISTS: { code: 'APPLICATION_ALREADY_EXISTS', status: 409 },

  // Trainers
  TRAINER_NOT_FOUND: { code: 'TRAINER_NOT_FOUND', status: 404 },
} as const;
```

---

## Fastify Global Error Handler

```typescript
// middlewares/error.middleware.ts
import { FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import { AppError } from '../utils/app-error';
import { logger } from '../utils/logger';

export function errorHandler(
  error: FastifyError | AppError | Error,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  const requestId = request.id;

  // Known application error
  if (error instanceof AppError) {
    logger.warn('Application error', {
      requestId,
      code: error.code,
      statusCode: error.statusCode,
      path: request.url,
    });

    return reply.status(error.statusCode).send({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details && { details: error.details }),
      },
    });
  }

  // Joi validation error (from Fastify schema validation)
  if (error.validation) {
    const details = error.validation.reduce((acc, v) => {
      const field = v.instancePath.replace(/^\//, '') || v.params?.missingProperty;
      acc[field] = v.message ?? 'Invalid value.';
      return acc;
    }, {} as Record<string, string>);

    return reply.status(400).send({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed.',
        details,
      },
    });
  }

  // Unknown / unexpected error — log full details, return generic message
  logger.error('Unhandled error', {
    requestId,
    error: error.message,
    stack: error.stack,
    path: request.url,
    method: request.method,
  });

  return reply.status(500).send({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred. Please try again.',
    },
  });
}
```

---

## Frontend Error Handling

### RTK Query Error Handling

```typescript
// hooks/useCourseList.ts
export function useCourseList(filters: CourseFilters) {
  const { data, isLoading, isError, error } = useGetCoursesQuery(filters);

  const errorMessage = isError
    ? extractApiError(error)
    : null;

  return { courses: data?.items ?? [], isLoading, isError, errorMessage };
}

// utils/extract-api-error.ts
export function extractApiError(error: unknown): string {
  if (isFetchBaseQueryError(error)) {
    const apiError = error.data as ApiErrorResponse;
    return apiError?.error?.message ?? 'errors.unexpected';
  }
  return 'errors.unexpected';
}
```

### Component Error Rendering

```tsx
// ✅ CORRECT — all four states handled
if (isLoading) return <Skeleton />;
if (isError)   return <ErrorState message={t(errorMessage)} />;
if (!items.length) return <EmptyState />;
return <DataList items={items} />;
```

### Form Submission Errors

```tsx
// ✅ CORRECT
const onSubmit = async (data: FormValues) => {
  try {
    await createCourse(data).unwrap();
    toast.success(t('courses.create.success'));
    router.push('/admin/courses');
  } catch (err) {
    const message = extractApiError(err);
    toast.error(t(message));
  }
};
```

---

## Error Boundaries

Wrap feature areas and the full app shell in React error boundaries:

```tsx
// components/error-boundary.tsx
export class ErrorBoundary extends React.Component<...> {
  // Catches render-phase errors; logs to error service; shows fallback UI
}
```

---

## Unhandled Rejection Handler (Backend)

```typescript
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled promise rejection', { reason, promise });
  // Do NOT crash the server in production — log and alert
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
  process.exit(1); // Crash and let PM2/Docker restart
});
```

---

## Rules Summary

| Rule | Enforcement |
|---|---|
| Never expose stack traces to client | Global error handler strips them |
| Never expose Prisma/SQL error messages | Catch in repository, rethrow as AppError |
| Never use generic messages in services | Use error code registry |
| Always log unexpected errors with full context | Global error handler |
| Always return typed `AppError` | Custom class enforced in services |
| Frontend never crashes on API error | Always handle `isError` state |
