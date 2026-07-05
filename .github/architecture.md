# Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
│          Next.js 16+ App Router (SSR / SSG / ISR)          │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS / REST
┌──────────────────────────▼──────────────────────────────────┐
│                         API LAYER                           │
│                    Fastify + TypeScript                     │
│          JWT Auth │ Swagger │ Rate Limiting │ CORS          │
└──────────────────────────┬──────────────────────────────────┘
                           │ Prisma ORM
┌──────────────────────────▼──────────────────────────────────┐
│                      DATABASE LAYER                         │
│                    MySQL (via Prisma)                       │
└─────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

### Layer Responsibilities

```
app/[locale]/page.tsx
  └── Minimal shell. Renders feature component. No business logic.

features/<module>/
  ├── components/      ← Presentational UI
  ├── hooks/           ← Custom hooks consuming RTK Query
  └── index.ts         ← Public API of the feature

store/
  ├── api/             ← RTK Query API slices (one per domain)
  └── slices/          ← Zustand stores (UI state only)
```

### Data Flow (read)
```
Page renders Feature
  → Feature uses Hook
    → Hook calls RTK Query selector / action
      → RTK Query fetches from API
        → API returns typed response
          → Component renders data
```

### Data Flow (write / mutation)
```
User interaction
  → Form submission (React Hook Form + Zod validation)
    → Hook dispatches RTK Query mutation
      → Optimistic update or loading state shown
        → API response received
          → Cache invalidated / updated
            → Toast notification via Sonner
```

### State Ownership

| State Type | Tool |
|---|---|
| Server data (async) | RTK Query |
| UI-only (modals, sidebar, theme) | Zustand |
| Form state | React Hook Form |
| URL state | Next.js `useSearchParams` / `useRouter` |

---

## Backend Architecture

### Layer Responsibilities

```
Route (Fastify plugin)
  └── Validates request shape (Joi schema)
      └── Delegates to Controller

Controller
  └── Orchestrates: calls Services, maps response DTO
      └── No business logic, no DB access

Service
  └── Implements business logic
      └── Calls Repositories for data access
          └── Uses transactions for multi-table operations

Repository
  └── All Prisma queries live here
      └── Returns domain entities or typed projections

Prisma
  └── Type-safe ORM, MySQL driver
```

### Request Lifecycle
```
Incoming Request
  → Fastify hooks (auth, rate-limit, CORS)
    → Route handler
      → Joi validation (400 on failure)
        → Controller.method()
          → Service.method()
            → Repository.method()
              → Prisma query
            ← Typed result
          ← Business entity
        ← Response DTO
      ← JSON response (standardized envelope)
```

### Error Propagation
```
Repository throws AppError
  ↑ re-thrown by Service
    ↑ caught by Controller → maps to HTTP response
      OR caught by Fastify error handler → standard error envelope
```

---

## Repository Structure (Two Separate Repos)

```
# Repository 1 — Frontend
ecole-web/
├── app/                    # Next.js App Router pages
├── features/               # Feature modules
├── components/             # Shared UI components
├── hooks/                  # Shared hooks
├── store/                  # RTK Query + Zustand
├── lib/                    # Utilities, helpers
├── messages/               # i18n translation files
├── types/                  # Local TypeScript types (NOT shared with API)
├── .env.local              # Local env (git-ignored)
├── next.config.ts
└── package.json            # Self-contained, no workspaces

# Repository 2 — Backend
ecole-api/
├── src/
│   ├── routes/             # Fastify route plugins
│   ├── controllers/        # Request handlers
│   ├── services/           # Business logic
│   ├── repositories/       # Data access layer (Prisma only)
│   ├── schemas/            # Zod validation schemas
│   ├── dtos/               # Data transfer objects
│   ├── plugins/            # Fastify plugin registrations
│   ├── utils/              # Pure utility functions
│   ├── config/             # Environment & app config
│   └── types/              # Local TypeScript types (NOT shared with web)
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── logs/                   # Log files (git-ignored)
├── .env                    # Local env (git-ignored)
└── package.json            # Self-contained, no workspaces

# Governance (not a deployable project)
.github/                    # This governance documentation
docs/                       # Technical documentation
```

**Types defined in `ecole-web/types/` and `ecole-api/src/types/` are intentionally separate.**
The API response contract (JSON shape) is the coupling point, not TypeScript types.

---

## Cross-Cutting Concerns

| Concern | Implementation |
|---|---|
| Authentication | JWT (access + refresh) via HTTP-only cookies |
| Authorization | Role-based middleware on protected routes |
| Validation | Zod (both frontend and backend), independent schemas |
| Error Handling | Centralized Fastify error handler; typed `AppError` class |
| Logging | Fastify built-in Pino logger; daily log rotation via `pino-rotating-file-stream` |
| i18n | next-intl (frontend); locale-aware messages (backend) |
| CORS | `@fastify/cors` plugin; allowlist of origins (web domain only) |
| Rate Limiting | `@fastify/rate-limit` per route group |
| API Documentation | `@fastify/swagger` + `@fastify/swagger-ui` auto-generated |
| Caching | RTK Query cache (client); ISR (Next.js pages) |
| Email | Nodemailer (synchronous — no queue on shared hosting) |
| Business Constraints | See `.github/constraints.md` |

---

## Dependency Rules (Strict)

```
# ecole-web internal
web/app      → web/features   ✅
web/features → web/hooks      ✅
web/hooks    → web/store      ✅

# ecole-api internal
api/routes   → api/controllers ✅
api/controllers → api/services ✅
api/services → api/repositories ✅
api/repositories → prisma      ✅

api/controllers → api/schemas  ✅
api/controllers → api/dtos     ✅

# Cross-project (FORBIDDEN)
ecole-web    → ecole-api (file import)   ❌  (HTTP only)
ecole-api    → ecole-web (file import)   ❌
Any layer    → layer above it            ❌  (no upward dependency)
```
