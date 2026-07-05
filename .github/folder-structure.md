# Folder Structure

## Overview: Two Separate Repositories

```
# No monorepo. No shared packages.

ecole-web/    ← Git repo 1: Next.js 16.2.10 frontend
ecole-api/    ← Git repo 2: Fastify 5.10.0 backend

# Governance (not deployed)
.github/      ← Engineering governance
docs/         ← Technical docs
```

Each project is **self-contained**: its own `package.json`, its own `node_modules`, its own deployment process.

---

## Frontend: `ecole-web/`

```
ecole-web/
├── app/                              # Next.js App Router
│   ├── [locale]/                     # i18n root
│   │   ├── layout.tsx                # Root locale layout (html, body, providers)
│   │   ├── page.tsx                  # Homepage
│   │   ├── not-found.tsx
│   │   ├── (public)/                 # Public route group
│   │   │   ├── courses/
│   │   │   │   ├── page.tsx          # Course catalog
│   │   │   │   └── [slug]/
│   │   │   │       ├── page.tsx      # Course detail
│   │   │   │       └── apply/
│   │   │   │           └── page.tsx  # Application form
│   │   │   ├── trainers/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   └── contact/
│   │   │       └── page.tsx
│   │   └── (admin)/                  # Admin route group (auth-gated)
│   │       ├── layout.tsx            # Admin layout (sidebar, header)
│   │       ├── dashboard/
│   │       │   └── page.tsx
│   │       ├── courses/
│   │       │   ├── page.tsx
│   │       │   ├── new/
│   │       │   │   └── page.tsx
│   │       │   └── [id]/
│   │       │       └── edit/
│   │       │           └── page.tsx
│   │       ├── sessions/
│   │       ├── groups/
│   │       ├── trainers/
│   │       ├── applications/
│   │       └── settings/
│   ├── sitemap.ts
│   └── robots.ts
│
├── features/                         # Feature modules (domain-driven)
│   ├── courses/
│   │   ├── components/
│   │   │   ├── CourseCard.tsx
│   │   │   ├── CourseList.tsx
│   │   │   ├── CourseDetail.tsx
│   │   │   ├── CourseForm.tsx
│   │   │   ├── CourseFilters.tsx
│   │   │   ├── CourseListSkeleton.tsx
│   │   │   └── CourseEmptyState.tsx
│   │   ├── hooks/
│   │   │   ├── useCourseList.ts
│   │   │   ├── useCourseDetail.ts
│   │   │   └── useCourseForm.ts
│   │   ├── schemas/
│   │   │   └── course.schema.ts      # Zod v4 schema (local to ecole-web)
│   │   ├── types/
│   │   │   └── course.types.ts       # Local types, NOT from ecole-api
│   │   └── index.ts                  # Public API
│   ├── trainers/
│   ├── applications/
│   ├── sessions/
│   ├── groups/
│   ├── dashboard/
│   └── auth/
│
├── components/                       # Shared/global UI components
│   ├── ui/                           # shadcn/ui components (generated)
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── Sidebar.tsx
│   │   └── Navigation.tsx
│   ├── seo/
│   │   ├── CourseJsonLd.tsx
│   │   └── OrganizationJsonLd.tsx
│   └── common/
│       ├── ErrorState.tsx
│       ├── EmptyState.tsx
│       ├── LoadingSpinner.tsx
│       └── Pagination.tsx
│
├── store/
│   ├── index.ts                      # Redux store setup
│   ├── api/                          # RTK Query slices
│   │   ├── courses-api.ts
│   │   ├── trainers-api.ts
│   │   ├── sessions-api.ts
│   │   ├── applications-api.ts
│   │   └── auth-api.ts
│   └── slices/
│       └── ui-store.ts               # Zustand (UI state only)
│
├── hooks/                            # Global shared hooks
│   ├── useDebounce.ts
│   └── useMediaQuery.ts
│
├── lib/                              # Pure utility functions
│   ├── utils.ts                      # cn() and general utils
│   ├── api-client.ts                 # RTK Query baseQuery config
│   ├── i18n.ts                       # next-intl helpers
│   ├── validation-constants.ts       # Local copy of validation bounds
│   └── format.ts
│
├── messages/                         # i18n translation files
│   ├── fr/
│   ├── ar/
│   ├── kab/
│   └── en/
│
├── types/                            # Local TypeScript types
│   ├── api.types.ts                  # ApiResponse, PaginatedResponse (local)
│   ├── auth.types.ts
│   └── index.ts
│
├── styles/
│   └── globals.css
│
├── public/
│   ├── images/
│   └── og-default.jpg
│
├── __tests__/                        # Test setup and factories
│   ├── factories/
│   ├── mocks/
│   └── setup.ts
├── e2e/                              # Playwright E2E tests
│   ├── courses.spec.ts
│   ├── applications.spec.ts
│   └── admin.spec.ts
│
├── middleware.ts                     # next-intl locale middleware
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── .env.local                        # Git-ignored
├── .env.example                      # Committed, no real values
└── tsconfig.json
```

---

## Backend: `ecole-api/`

```
ecole-api/
├── src/
│   ├── app.ts                        # Fastify app factory
│   ├── server.ts                     # Entry point (listen)
│   │
│   ├── routes/                       # Fastify route plugins
│   │   ├── index.ts                  # Route registration
│   │   ├── auth.routes.ts
│   │   ├── course.routes.ts
│   │   ├── session.routes.ts
│   │   ├── group.routes.ts
│   │   ├── trainer.routes.ts
│   │   ├── application.routes.ts
│   │   └── contact.routes.ts
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── course.controller.ts
│   │   └── ...
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── course.service.ts
│   │   ├── email.service.ts
│   │   └── ...
│   │
│   ├── repositories/
│   │   ├── course.repository.ts
│   │   ├── session.repository.ts
│   │   ├── trainer.repository.ts
│   │   ├── application.repository.ts
│   │   └── user.repository.ts
│   │
│   ├── schemas/                      # Zod v4 validation schemas (local)
│   │   ├── course.schema.ts
│   │   ├── auth.schema.ts
│   │   └── ...
│   │
│   ├── plugins/
│   │   ├── prisma.plugin.ts
│   │   ├── auth.plugin.ts
│   │   ├── swagger.plugin.ts
│   │   ├── cors.plugin.ts
│   │   ├── helmet.plugin.ts
│   │   ├── rate-limit.plugin.ts
│   │   └── zod-type-provider.plugin.ts
│   │
│   ├── utils/
│   │   ├── app-error.ts
│   │   ├── api-response.ts
│   │   ├── pagination.ts
│   │   ├── slug.ts
│   │   └── mask-pii.ts
│   │
│   ├── config/
│   │   ├── env.ts                    # Validated env vars
│   │   ├── validation.ts             # Validation constants (local copy)
│   │   └── error-codes.ts            # Error code registry
│   │
│   └── types/
│       ├── fastify.d.ts              # FastifyInstance augmentation
│       └── index.ts                  # Local types only
│
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│
├── templates/
│   └── emails/                       # Email HTML templates per locale
│
├── logs/                             # Pino log files (git-ignored)
│
├── src/__tests__/                    # Test utilities & factories
│   ├── factories/
│   ├── helpers/
│   └── setup.ts
│
├── vitest.config.ts
├── .env                              # Git-ignored
├── .env.test                         # Test DB env (git-ignored)
├── .env.example                      # Committed, no real values
├── tsconfig.json
└── package.json                      # Self-contained, no workspace
│   ├── config/
│   │   ├── env.ts                    # Validated env vars
│   │   └── error-codes.ts            # Error code registry
│   │
│   └── types/
│       ├── fastify.d.ts              # FastifyInstance augmentation
│       └── index.ts
│
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│
├── logs/                             # Log files (git-ignored)
├── templates/
│   └── emails/                       # Email templates per locale
│
├── __tests__/                        # Test utilities & factories
│   ├── factories/
│   └── helpers/
│
├── tsconfig.json
└── package.json
```

---

> ⚠️ **No `packages/shared/` exists.** There is no shared package between `ecole-web/` and `ecole-api/`.
> Each project defines its own types, constants, and validation schemas independently.

---

## Documentation: `docs/`

```
docs/
├── architecture/
│   └── overview.md
├── api/
│   └── overview.md
├── database/
│   └── schema.md
├── deployment/
│   └── guide.md
├── development/
│   └── setup.md
├── modules/
│   └── overview.md
└── diagrams/
    └── README.md
```
