# Architecture Overview

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         PUBLIC INTERNET                         │
└──────────────────┬──────────────────────────────────────────────┘
                   │
          ┌────────▼────────┐
          │   CDN / Proxy   │  (static assets, edge caching)
          └────────┬────────┘
                   │
    ┌──────────────┴──────────────┐
    │                             │
┌───▼───────────────┐   ┌────────▼──────────────┐
│   Next.js Web     │   │    Fastify API         │
│  (SSR / ISR / SG) │   │  (REST, Swagger, JWT)  │
│  Port 3000        │   │  Port 3001             │
└───────────────────┘   └────────┬──────────────┘
                                 │
                        ┌────────▼──────────────┐
                        │      MySQL Database    │
                        │   (via Prisma ORM)     │
                        └───────────────────────┘
```

## Technology Decisions

### Why Next.js App Router?
- Native SSR/ISR for SEO-critical public pages
- React Server Components reduce client-side JS
- Built-in image/font optimization
- Native i18n routing support with `next-intl`

### Why Fastify?
- 30–40% faster than Express (benchmarked)
- Schema-based validation built-in (JSON Schema / Joi)
- Plugin architecture enforces clean separation
- First-class TypeScript support

### Why Prisma?
- Type-safe queries auto-generated from schema
- Migration system with version control
- Excellent TypeScript integration
- Intuitive relation queries prevent N+1

### Why MySQL?
- Strong ACID compliance for financial/academic data
- Wide hosting availability in Algeria/region
- Familiar to most DBAs
- Full-text search available

### Why RTK Query over React Query or SWR?
- Unified state management with Redux DevTools
- Tag-based cache invalidation is explicit and predictable
- Code generation from OpenAPI possible
- Team familiarity with Redux ecosystem

## Data Flow Summary

```
Browser
  └─→ Next.js Server Component (SSR)
        └─→ fetch() to Fastify API (/api/v1/...)
              └─→ Fastify route validates (Joi)
                    └─→ Controller
                          └─→ Service (business logic)
                                └─→ Repository (Prisma query)
                                      └─→ MySQL
```

## Security Boundary

```
INTERNET
  │ HTTPS only
  ▼
[Next.js] ←── JWT (cookie) ──→ [Fastify]
  │                                │
  │ No direct DB access            │ Prisma (parameterized queries)
  │                                │
                               [MySQL]
```

## Scaling Considerations

- Both apps are stateless — horizontal scaling is possible
- Session state: JWT (stateless) — no sticky sessions needed
- DB connection pooling via Prisma's built-in pool
- Future: Redis for server-side caching, CDN for static assets
- Future: Read replicas for reporting queries
