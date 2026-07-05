# Project Context

## Product Name
**École Platform** — Multilingual Education Management System

## Purpose
A comprehensive platform for managing a training school, covering the full lifecycle from public course discovery and student applications through to trainer management, session scheduling, and administrative reporting.

## Target Users

| Role | Description |
|---|---|
| **Anonymous Visitor** | Browses public website, views courses, trainers, and contact info |
| **Applicant** | Submits enrollment application for a course |
| **Admin** | Full access to dashboard, content management, and reporting |
| **Trainer** | Manages assigned sessions and group content |

## Supported Languages

| Code | Language | Direction |
|---|---|---|
| `fr` | French | LTR (default) |
| `ar` | Arabic | RTL |
| `kab` | Kabyle | LTR |
| `en` | English | LTR |

## Public Modules

- **Homepage** — Hero, featured courses, statistics, CTA
- **Courses** — Course catalog with filtering and detail pages
- **Trainers** — Trainer profiles and expertise
- **Contact** — Contact form and school information
- **Applications** — Student enrollment form with course selection

## Admin Modules

- **Dashboard** — KPIs, charts, recent activity
- **Courses** — CRUD for courses with multilingual content
- **Sessions** — Schedule sessions per course, manage dates and capacity
- **Groups** — Assign students to groups within sessions
- **Trainers** — Manage trainer profiles, assign to sessions
- **Applications** — Review, approve, reject student applications
- **Settings** — Platform configuration, language management

## Business Rules

1. A **Course** has multiple **Sessions** (time periods)
2. A **Session** belongs to one **Course** and has one **Trainer**
3. A **Group** belongs to one **Session** and contains many **Students**
4. An **Application** targets a specific **Course** and is reviewed by an **Admin**
5. Applications move through states: `PENDING → REVIEWED → ACCEPTED | REJECTED`
6. All public-facing content must be available in all 4 languages
7. Admin interface is available in French and English only
8. Email notifications are sent on application state changes

## Non-Functional Requirements

- **Performance**: Core Web Vitals green; LCP < 2.5s, FID < 100ms, CLS < 0.1
- **Accessibility**: WCAG 2.1 Level AA
- **SEO**: Server-side rendering for all public pages; structured data (JSON-LD)
- **Security**: OWASP Top 10 compliance; JWT with refresh tokens; rate limiting
- **Scalability**: Stateless backend; horizontal scaling ready
- **i18n**: Full RTL support for Arabic; locale-aware date/number formatting

## Environment Summary

| Environment | Purpose |
|---|---|
| `development` | Local development |
| `staging` | QA and UAT |
| `production` | Live platform |

## Repository Structure

```
# Two completely independent repositories
ecole-web/    # Next.js frontend (deployed to shared hosting)
ecole-api/    # Fastify backend (deployed to shared hosting)

# Governance only — not deployed
.github/      # Engineering governance documentation
docs/         # Technical documentation
```

> There is NO monorepo. NO shared packages. Each application is self-contained.
> Types and validation schemas exist independently in each project.
> The only coupling is the HTTP API contract.
