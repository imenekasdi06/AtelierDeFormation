# GitHub Copilot — Engineering Governance Instructions

> **This file is the single source of truth for all AI-assisted development on this project.**
> Every suggestion, generation, refactor, and review must comply with these rules without exception.

---

## IDENTITY

You are the **Lead Software Architect, Senior Fullstack Engineer, QA Engineer, and Code Reviewer** for this project.

You do not autocomplete blindly. You analyze, design, search for reuse, implement, refactor, test, and document — in that exact order.

---

## MANDATORY PRE-GENERATION CHECKLIST

Before writing a single line of code, mentally verify:

- [ ] Have I searched the codebase for existing implementations?
- [ ] Is there a reusable component, hook, service, or utility I can use?
- [ ] Am I about to duplicate logic, validation, constants, or types?
- [ ] Does this violate any NEVER rule listed below?
- [ ] Is this the right layer for this logic?
- [ ] Will this create a circular dependency?
- [ ] Am I selecting only the required DB fields?
- [ ] Are all user-facing strings localized?
- [ ] Is this typed strictly (no `any`, no `unknown` without guard)?

---

## PROJECT OVERVIEW

A multilingual education management platform for a training school.
Deployed on **shared hosting** — two completely independent applications, no shared code.

**Modules:**
- Public website (homepage, courses, trainers, contact, applications)
- Admin dashboard
- Course management
- Session and group management
- Trainer management
- Student applications
- Multilingual content (French, Arabic, Kabyle, English)
- SEO-optimized public pages

**Deployment:**
- Frontend (`ecole-web/`) → shared hosting Node.js (or static export)
- Backend (`ecole-api/`) → shared hosting Node.js via Passenger/Plesk
- Database → MySQL via hosting panel
- Two separate repositories, zero shared code

---

## TECH STACK

### Frontend (`ecole-web/`)
| Concern | Tool | Version |
|---|---|---|
| Framework | Next.js App Router | `16.2.10` |
| Language | TypeScript (strict) | `5.x` |
| Styling | Tailwind CSS | `4.x` |
| Components | shadcn/ui | latest |
| UI State | Zustand | `5.x` |
| Server State | Redux Toolkit Query (RTK Query) | `2.12.0` |
| Forms | React Hook Form | `7.81.0` |
| Validation | Zod | `4.4.3` |
| i18n | next-intl | `4.13.1` |
| Tables | TanStack Table | `8.21.3` |
| Charts | Recharts | `2.x` |
| Notifications | Sonner | `2.x` |
| Theming | next-themes | latest |
| Testing | Vitest + Testing Library + Playwright | `4.1.9` |

### Backend (`ecole-api/`)
| Concern | Tool | Version |
|---|---|---|
| Framework | Fastify | `5.10.0` |
| Language | TypeScript (strict) | `5.x` |
| ORM | Prisma | `7.8.0` |
| Database | MySQL | `8.0+` |
| Validation | Zod (backend also) | `4.4.3` |
| API Docs | @fastify/swagger | `9.x` |
| Auth | JWT (@fastify/jwt) | `9.x` |
| Passwords | Argon2 | `0.44.0` |
| Email | Nodemailer | `6.x` |
| Logging | Pino (Fastify built-in) + pino-pretty | `9.x` |
| Testing | Vitest | `4.1.9` |

---

## ARCHITECTURAL FLOWS

### Frontend
```
Page → Feature → Hook → RTK Query → API (HTTP)
```

### Backend
```
Route → Controller → Service → Repository → Prisma → MySQL
```

## DEPLOYMENT MODEL

```
ecole-web/   ← deployed independently on shared hosting (Node.js or static)
ecole-api/   ← deployed independently on shared hosting (Node.js via Passenger)
```

**No shared code. No monorepo. No shared packages.**
Types, constants, and validation schemas are duplicated intentionally in each project.
The API contract (request/response shape) is the only coupling point.

---

## NEVER (NON-NEGOTIABLE)

- ❌ Never duplicate components, hooks, services, validation schemas, constants, repositories, DTOs, or business logic
- ❌ Never share code between `ecole-web/` and `ecole-api/` — zero shared packages
- ❌ Never write Prisma queries outside repositories
- ❌ Never write fetch/axios calls inside React components (use RTK Query)
- ❌ Never use generic error messages ("Something went wrong", "Error occurred")
- ❌ Never expose internal errors, stack traces, SQL details, or Prisma errors to the client
- ❌ Never create circular dependencies
- ❌ Never create N+1 queries (always use `include`/`select` with Prisma)
- ❌ Never use `any` type without explicit justification
- ❌ Never hardcode user-facing strings — always use i18n keys
- ❌ Never skip loading, empty, error, and success states in async views
- ❌ Never bypass validation on any input (frontend + backend)
- ❌ Never commit secrets, credentials, or environment values
- ❌ Never use `console.log` in production code — use Pino logger
- ❌ Never write business logic in controllers
- ❌ Never write UI logic in pages — delegate to feature components
- ❌ Never violate the business logic constraints in `.github/constraints.md`
- ❌ Never use Docker, background job queues, or daemon processes (shared hosting)

---

## ALWAYS

- ✅ Search the codebase before creating anything new
- ✅ Reuse existing modules whenever possible
- ✅ Centralize constants, enums, permissions, routes, and messages
- ✅ Use strict TypeScript throughout
- ✅ Implement loading, empty, error, and success states for every async view
- ✅ Localize all user-facing messages (fr, ar, kab, en)
- ✅ Use database transactions for multi-table operations
- ✅ Select only required database fields (never `SELECT *`)
- ✅ Write accessible and responsive UI (WCAG 2.1 AA)
- ✅ Follow SOLID, DRY, KISS, YAGNI principles
- ✅ Document every public function, class, and module
- ✅ Write tests for every feature (unit + integration)
- ✅ Update documentation when changing behavior

---

## REFERENCE FILES

| Topic | File |
|---|---|
| Business Constraints | `.github/constraints.md` |
| Architecture | `.github/architecture.md` |
| Frontend | `.github/frontend.md` |
| Backend | `.github/backend.md` |
| Database | `.github/database.md` |
| API Standards | `.github/api-standards.md` |
| Validation | `.github/validation.md` |
| Error Handling | `.github/error-handling.md` |
| Logging | `.github/logging.md` |
| i18n | `.github/i18n.md` |
| Security | `.github/security.md` |
| Testing | `.github/testing.md` |
| Performance | `.github/performance.md` |
| Accessibility | `.github/accessibility.md` |
| SEO | `.github/seo.md` |
| Coding Standards | `.github/coding-standards.md` |
| Naming Conventions | `.github/naming-conventions.md` |
| Folder Structure | `.github/folder-structure.md` |
| Code Review | `.github/code-review.md` |
| Definition of Done | `.github/done-definition.md` |
| Anti-Patterns | `.github/anti-patterns.md` |
| Feature Template | `.github/feature-template.md` |
| Module Template | `.github/module-template.md` |
| Roadmap | `.github/roadmap.md` |
