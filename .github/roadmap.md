# Roadmap

## Status Legend

| Symbol | Meaning |
|---|---|
| ✅ | Completed |
| 🔄 | In Progress |
| 📋 | Planned |
| 💡 | Under Consideration |
| ❌ | Cancelled / Deferred |

> Last verified against actual code state (not just intent) on 2026-07-06.

---

## Phase 0 — Foundation

> Establish governance, architecture, and project scaffolding.

| Task | Status | Notes |
|---|---|---|
| Engineering governance system | ✅ | `.github/` docs complete |
| Project documentation | ✅ | `docs/` structure complete |
| Monorepo setup (Turborepo) | ❌ | Superseded by decision in `project-context.md`: two independent repos, no shared packages |
| Shared packages structure | ❌ | Same as above — intentionally not shared; HTTP contract is the only coupling point |
| TypeScript strict config | ✅ | `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` on in both apps; `tsc --noEmit` passes clean in both |
| ESLint + Prettier config | 📋 | No `eslint`/`prettier` devDependency installed in either app yet; `lint` scripts reference tooling that isn't there |
| Git hooks (husky + lint-staged) | 📋 | |
| CI/CD pipeline (GitHub Actions) | 📋 | No `.github/workflows/` yet |

---

## Phase 1 — Backend Core

> API foundation, auth, and core entities.

| Task | Status | Notes |
|---|---|---|
| Fastify app setup | ✅ | Plugins, error handler, 404 handler wired in `app.ts` |
| Prisma schema (v1) | ✅ | All core entities modeled; note: no `prisma/migrations/` — schema is applied via `db push`, not tracked migrations |
| Database migrations | 📋 | Schema exists but isn't migration-tracked; needed before first real deploy |
| JWT authentication | ✅ | Login, refresh (rotation), logout, `/me` |
| Role-based authorization | ✅ | `requireRole` preHandler, ADMIN/TRAINER |
| Request logging | ✅ | Fastify's built-in Pino logger (not Winston as originally planned), rotating file stream in production |
| Swagger documentation | ✅ | `@fastify/swagger` + UI |
| Rate limiting | ✅ | Global + stricter per-route limits (auth, applications, contact) |
| CORS + Helmet | ✅ | |
| Health check endpoint | ✅ | `GET /health` |

---

## Phase 2 — Course & Session Management

> Admin CRUD for courses, sessions, and groups.

| Task | Status | Notes |
|---|---|---|
| **Courses API** | ✅ | CRUD + multilingual, verified end-to-end |
| Category management | ✅ | Backend + admin UI (list/create/edit/delete, 4-locale translations) |
| **Sessions API** | ✅ | Backend + admin UI (create/edit dialog, course/trainer pickers) |
| **Groups API** | ✅ | Backend + admin UI (list/create/delete + enroll-accepted-applicant flow, capacity-checked in a transaction) |
| **Trainers API** | ✅ | Trainer creation now provisions the backing `User` account (email/password) in the same transaction — previously required a pre-existing `userId` with no way to create one |
| File upload for trainer photos | ✅ | `@fastify/multipart` + magic-byte MIME sniffing (`file-type`) + dimension check (`image-size`) + UUID filenames, served via `@fastify/static` under `/uploads/` |
| Multilingual content (all 4 locales) | ✅ | Courses/Categories/Trainers admin forms support fr/ar/kab/en tabs; only French is required, others optional |

---

## Phase 3 — Student Applications

> Public application flow and admin review workflow.

| Task | Status | Notes |
|---|---|---|
| **Applications API** | ✅ | Submit, review, status change |
| Application status transitions | ✅ | Strict state machine enforced in service layer (AC-03) |
| Email notifications | ✅ | Nodemailer, synchronous (per SH-01) |
| **Contact form API** | ✅ | |
| Anti-spam (rate limit + honeypot) | ✅ | Rate limit in place; no honeypot field found — minor gap |

---

## Phase 4 — Frontend Public Website

> Next.js public-facing pages with SSR/ISR and i18n.

| Task | Status | Notes |
|---|---|---|
| Next.js App Router setup | ✅ | |
| next-intl configuration | ✅ | 4 locales; RTL for Arabic |
| Homepage | ✅ | |
| Course catalog | ✅ | Filtering, pagination |
| Course detail page | ✅ | |
| Trainer list + profiles | ✅ | |
| Application form | ✅ | RHF + Zod |
| Contact page | ✅ | |
| Sitemap + robots.txt | ✅ | |
| Core Web Vitals optimization | 📋 | Not audited |

---

## Phase 5 — Admin Dashboard

> Full admin interface for platform management.

| Task | Status | Notes |
|---|---|---|
| Admin layout (sidebar, header) | ✅ | |
| Dashboard with KPIs | ✅ | |
| Courses management table | ✅ | List + create/edit pages (`/admin/courses/new`, `/admin/courses/[id]/edit`) |
| Categories management | ✅ | |
| Sessions management | ✅ | |
| Groups management | ✅ | Including enroll-accepted-applicant flow |
| Trainers management | ✅ | Including account creation and photo upload |
| Applications review | ✅ | Status workflow |
| RTK Query integration (all entities) | ✅ | One API slice per domain, including Groups (added this session) |
| Dark mode (next-themes) | 📋 | Not found |
| Responsive admin UI | 🔄 | Works but not explicitly audited across breakpoints |
| Settings module (platform config, language mgmt) | 📋 | Mentioned in `project-context.md`; no backend or frontend exists yet — needs scoping before building |

---

## Phase 6 — Quality & Hardening

> Testing, performance, accessibility, and security audit.

| Task | Status | Notes |
|---|---|---|
| Unit tests (services) — 80% coverage | 📋 | Far below target: ~5 backend test files for 65+ source files, 2 frontend test files total |
| Integration tests (all routes) | 📋 | None found |
| E2E tests (Playwright) | 📋 | Not set up |
| Accessibility audit (WCAG 2.1 AA) | 📋 | Components use semantic HTML/ARIA by convention but no formal audit done |
| Security audit (OWASP Top 10) | 📋 | Core mechanisms in place (JWT, argon2, rate limiting, Zod/Joi validation, magic-byte file checks) but no formal audit |
| Performance audit (Lighthouse) | 📋 | |
| SEO audit | 📋 | |
| Load testing | 📋 | |
| Known bug: `generateUniqueSlug` test | 🔄 | `slug.test.ts` has an off-by-one in its *expected value*, not in the implementation — worth a quick fix |

---

## Phase 7 — Deployment

> Production infrastructure and DevOps.

| Task | Status | Notes |
|---|---|---|
| Docker containerization | ❌ | Explicitly out of scope — see SH-02 (shared hosting, no Docker) |
| Environment configuration | ✅ | `.env`, `.env.development`, `.env.example` present |
| Database backup strategy | 📋 | |
| CDN for static assets | 📋 | |
| SSL/TLS | 📋 | Hosting-panel responsibility, not yet documented |
| Monitoring & alerting | 📋 | |
| Log aggregation | 📋 | Rotating file logs exist locally; no central aggregation |
| Production deploy checklist | 📋 | |

---

## Future Considerations (Phase 8+)

| Feature | Priority | Notes |
|---|---|---|
| Student portal (login, progress) | 💡 | Requires student user role |
| Online course content (video/docs) | 💡 | Large storage requirement |
| Payment integration | 💡 | Course fees |
| Certificate generation | 💡 | PDF generation |
| SMS notifications | 💡 | Application updates |
| Mobile app (React Native) | 💡 | |
| Analytics dashboard | 💡 | Custom reporting |
| Redis caching | 💡 | Server-side response caching |
| Full-text search (Meilisearch) | 💡 | Course/trainer search |
| Multi-school support | 💡 | Multi-tenancy |

---

## Versioning

| Version | Description | Target |
|---|---|---|
| v0.1 | Foundation + Core API | Phase 0-1 |
| v0.2 | Course & Session Management | Phase 2 |
| v0.3 | Applications & Email | Phase 3 |
| v1.0-beta | Public website + Admin | Phase 4-5 |
| v1.0 | Production-ready (tested, hardened) | Phase 6-7 |
