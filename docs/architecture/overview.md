# Architecture Overview

## Deployment Model

Two completely independent applications on shared hosting:

| App | Domain | Stack |
|---|---|---|
| ecole-web/ | ecole.dz | Next.js 16.2.10, Node.js 20 |
| ecole-api/ | api.ecole.dz | Fastify 5.10.0, Prisma 7.8.0, Node.js 20 |

MySQL 8.0+ managed via hosting panel (cPanel/Plesk).

## Zero-Sharing Principle

ecole-web/ and ecole-api/ are completely separate codebases.

- No monorepo, no shared packages, no workspace configuration
- Types defined independently in each project
- Zod v4 schemas defined independently in each project
- The only coupling is the HTTP API response contract (JSON shape)

## Technology Decisions

### Why Next.js 16.2.10 App Router?
- Native SSR/ISR for SEO-critical public pages
- React Server Components reduce client-side JS
- Built-in image/font optimization
- Native i18n routing with next-intl 4.13.1

### Why Fastify 5.10.0?
- 30-40% faster than Express (benchmarked)
- Plugin architecture enforces clean separation
- First-class TypeScript support
- Built-in Pino logger (zero overhead, JSON-structured)

### Why Prisma 7.8.0?
- Type-safe queries auto-generated from schema
- Migration system with version control
- Prevents N+1 with explicit include/select

### Why Zod v4 (4.4.3) on Both Projects?
- Same mental model for both developers
- Type inference eliminates separate DTO interfaces — z.infer<typeof schema>
- No Joi dependency — one validation library for the entire stack

### Why RTK Query?
- Tag-based cache invalidation is explicit and predictable
- Unified state management with Redux DevTools
- Consistent async state pattern across all features

## Data Flow

`
Browser
  -> Next.js Server Component (SSR)
        -> fetch() to Fastify API /api/v1/...
              -> Fastify validates with Zod schema
                    -> Controller -> Service -> Repository
                          -> Prisma parameterized query
                                -> MySQL
`

## Business Constraints

All business logic constraints are documented in .github/constraints.md.
Every feature must verify these constraints at service layer with AppError codes.

## Shared Hosting Constraints

- No Docker
- No background job queues or workers
- No Redis
- Node.js via Phusion Passenger (cPanel/Plesk)
- MySQL connection pool: max 5 connections
- Synchronous email via Nodemailer (no queue)
- Always use process.env.PORT
