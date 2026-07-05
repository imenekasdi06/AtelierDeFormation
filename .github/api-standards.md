# API Standards

## Base URL

```
/api/v1/{resource}
```

All routes are prefixed with `/api/v1/` for versioning.

## HTTP Methods

| Action | Method | Example |
|---|---|---|
| List resources | `GET` | `GET /api/v1/courses` |
| Get single resource | `GET` | `GET /api/v1/courses/:id` |
| Create resource | `POST` | `POST /api/v1/courses` |
| Full update | `PUT` | `PUT /api/v1/courses/:id` |
| Partial update | `PATCH` | `PATCH /api/v1/courses/:id` |
| Delete resource | `DELETE` | `DELETE /api/v1/courses/:id` |
| Sub-resource list | `GET` | `GET /api/v1/courses/:id/sessions` |

## URL Conventions

- Lowercase, hyphen-separated: `/course-categories`
- Plural nouns for collections: `/courses`, `/trainers`
- Use path params for IDs: `/courses/:id`
- Use query params for filters, sorting, pagination, locale
- Avoid verbs in URLs — use HTTP method semantics

## Response Envelope

All responses wrap data in a consistent envelope:

```typescript
// Success — single resource
{
  "success": true,
  "data": { "id": "...", "title": "..." }
}

// Success — collection (paginated)
{
  "success": true,
  "data": {
    "items": [...],
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}

// Created
HTTP 201
{
  "success": true,
  "data": { "id": "..." }
}

// No Content (delete, void operations)
HTTP 204
(no body)

// Validation Error
HTTP 400
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed.",
    "details": {
      "email": "Must be a valid email address.",
      "name": "Name is required."
    }
  }
}

// Auth Error
HTTP 401
{
  "success": false,
  "error": { "code": "UNAUTHORIZED", "message": "Authentication required." }
}

// Permission Error
HTTP 403
{
  "success": false,
  "error": { "code": "FORBIDDEN", "message": "Insufficient permissions." }
}

// Not Found
HTTP 404
{
  "success": false,
  "error": { "code": "COURSE_NOT_FOUND", "message": "The requested course was not found." }
}

// Conflict
HTTP 409
{
  "success": false,
  "error": { "code": "COURSE_SLUG_TAKEN", "message": "A course with this slug already exists." }
}

// Server Error (NEVER expose internals)
HTTP 500
{
  "success": false,
  "error": { "code": "INTERNAL_SERVER_ERROR", "message": "An unexpected error occurred. Please try again." }
}
```

## ApiResponse Utility

```typescript
// utils/api-response.ts
export class ApiResponse {
  static success<T>(data: T, statusCode = 200) {
    return { success: true, data };
  }

  static paginated<T>(items: T[], total: number, page: number, limit: number) {
    return {
      success: true,
      data: {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static created<T>(data: T) {
    return { success: true, data };
  }
}
```

## Pagination

All list endpoints support pagination via query params:

```
GET /api/v1/courses?page=1&limit=20&sort=createdAt&order=desc
```

| Param | Type | Default | Max |
|---|---|---|---|
| `page` | integer | `1` | — |
| `limit` | integer | `20` | `100` |
| `sort` | string | `createdAt` | — |
| `order` | `asc` \| `desc` | `desc` | — |

## Filtering & Search

```
GET /api/v1/courses?locale=fr&categoryId=abc&search=web&isPublished=true
```

- All filter params validated in Joi schema
- Text search via `search` param (sanitized, no raw SQL)
- Boolean filters accept `true`/`false` strings

## Locale

All public endpoints that return multilingual content accept a `locale` query param:

```
GET /api/v1/courses?locale=ar
```

Default locale: `fr`

## Authentication

Protected routes require a valid JWT:

```
Authorization: Bearer <access_token>
```

Or via HTTP-only cookie `access_token` (preferred for browser clients).

## HTTP Status Code Reference

| Code | Meaning | When to Use |
|---|---|---|
| 200 | OK | Successful GET, PUT, PATCH |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Validation error, malformed input |
| 401 | Unauthorized | Missing or invalid JWT |
| 403 | Forbidden | Valid JWT but insufficient role |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Duplicate unique field |
| 422 | Unprocessable Entity | Business rule violation |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server failure |

## Rate Limiting

| Route Group | Limit |
|---|---|
| Auth (login, register) | 10 req / 15 min per IP |
| Public API | 100 req / min per IP |
| Admin API | 300 req / min per user |
| Contact form | 5 req / hour per IP |
| Application form | 3 req / hour per IP |

## CORS

Allowed origins defined in environment config. Never use `origin: '*'` in production.

## Request ID

Every request receives a unique `X-Request-Id` header (UUID v4). This ID is:
- Returned in the response headers
- Attached to all log entries for correlation
- Included in error responses for support tracking

## Swagger / OpenAPI

Auto-generated from Joi schemas via `fastify-swagger`. Available at:
- Development: `http://localhost:3001/documentation`
- Staging: `https://api-staging.ecole.dz/documentation`
- Production: disabled

## Versioning Strategy

- Current: `/api/v1/`
- When breaking changes are needed: introduce `/api/v2/` in parallel
- Deprecate v1 with `Deprecation` response header before removal
- Minimum 3-month deprecation window
