# Roadmap

## Status Legend

| Symbol | Meaning |
|---|---|
| ✅ | Completed |
| 🔄 | In Progress |
| 📋 | Planned |
| 💡 | Under Consideration |
| ❌ | Cancelled / Deferred |

---

## Phase 0 — Foundation (Current)

> Establish governance, architecture, and project scaffolding.

| Task | Status | Notes |
|---|---|---|
| Engineering governance system | ✅ | `.github/` docs complete |
| Project documentation | ✅ | `docs/` structure complete |
| Monorepo setup (Turborepo) | 📋 | |
| Shared packages structure | 📋 | `packages/shared/` |
| TypeScript strict config | 📋 | Both apps |
| ESLint + Prettier config | 📋 | Shared config |
| Git hooks (husky + lint-staged) | 📋 | |
| CI/CD pipeline (GitHub Actions) | 📋 | Lint, typecheck, test |

---

## Phase 1 — Backend Core

> API foundation, auth, and core entities.

| Task | Status | Notes |
|---|---|---|
| Fastify app setup | 📋 | Plugins, error handler |
| Prisma schema (v1) | 📋 | Core entities |
| Database migrations | 📋 | |
| JWT authentication | 📋 | Login, refresh, logout |
| Role-based authorization | 📋 | ADMIN, TRAINER |
| Request logging (Winston) | 📋 | |
| Swagger documentation | 📋 | Dev environment |
| Rate limiting | 📋 | Per-route |
| CORS + Helmet | 📋 | |
| Health check endpoint | 📋 | `GET /health` |

---

## Phase 2 — Course & Session Management

> Admin CRUD for courses, sessions, and groups.

| Task | Status | Notes |
|---|---|---|
| **Courses API** | 📋 | CRUD + multilingual |
| Category management | 📋 | |
| **Sessions API** | 📋 | Schedule management |
| **Groups API** | 📋 | Student groups per session |
| **Trainers API** | 📋 | Profiles + assignment |
| File upload for trainer photos | 📋 | |
| Multilingual content (all 4 locales) | 📋 | |

---

## Phase 3 — Student Applications

> Public application flow and admin review workflow.

| Task | Status | Notes |
|---|---|---|
| **Applications API** | 📋 | Submit, review, status change |
| Application status transitions | 📋 | PENDING → ACCEPTED/REJECTED |
| Email notifications | 📋 | Nodemailer + templates |
| **Contact form API** | 📋 | |
| Anti-spam (rate limit + honeypot) | 📋 | |

---

## Phase 4 — Frontend Public Website

> Next.js public-facing pages with SSR/ISR and i18n.

| Task | Status | Notes |
|---|---|---|
| Next.js App Router setup | 📋 | |
| next-intl configuration | 📋 | 4 locales, RTL for Arabic |
| Homepage | 📋 | Hero, courses, stats, CTA |
| Course catalog | 📋 | Filtering, pagination |
| Course detail page | 📋 | JSON-LD, Open Graph |
| Trainer list + profiles | 📋 | |
| Application form | 📋 | RHF + Zod |
| Contact page | 📋 | |
| Sitemap + robots.txt | 📋 | Auto-generated |
| Core Web Vitals optimization | 📋 | LCP < 2.5s |

---

## Phase 5 — Admin Dashboard

> Full admin interface for platform management.

| Task | Status | Notes |
|---|---|---|
| Admin layout (sidebar, header) | 📋 | |
| Dashboard with KPIs | 📋 | Recharts |
| Courses management table | 📋 | TanStack Table |
| Sessions management | 📋 | |
| Groups management | 📋 | |
| Trainers management | 📋 | |
| Applications review | 📋 | Status workflow |
| RTK Query integration (all entities) | 📋 | |
| Dark mode (next-themes) | 📋 | |
| Responsive admin UI | 📋 | Mobile-friendly |

---

## Phase 6 — Quality & Hardening

> Testing, performance, accessibility, and security audit.

| Task | Status | Notes |
|---|---|---|
| Unit tests (services) — 80% coverage | 📋 | |
| Integration tests (all routes) | 📋 | |
| E2E tests (Playwright) | 📋 | Critical user flows |
| Accessibility audit (WCAG 2.1 AA) | 📋 | |
| Security audit (OWASP Top 10) | 📋 | |
| Performance audit (Lighthouse) | 📋 | |
| SEO audit | 📋 | |
| Load testing | 📋 | |

---

## Phase 7 — Deployment

> Production infrastructure and DevOps.

| Task | Status | Notes |
|---|---|---|
| Docker containerization | 📋 | API + Web |
| Environment configuration | 📋 | Dev/Staging/Prod |
| Database backup strategy | 📋 | |
| CDN for static assets | 📋 | |
| SSL/TLS | 📋 | |
| Monitoring & alerting | 📋 | Uptime, error rate |
| Log aggregation | 📋 | |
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
