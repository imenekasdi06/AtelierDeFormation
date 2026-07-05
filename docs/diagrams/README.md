# Architecture Diagrams

This directory contains architecture diagrams for the platform.

## Diagram Types

| Diagram | Format | Tool |
|---|---|---|
| System Context | C4 Level 1 | draw.io / Mermaid |
| Container Diagram | C4 Level 2 | draw.io / Mermaid |
| ER Diagram | Entity-Relationship | Prisma + dbdiagram.io |
| Data Flow | Sequence Diagram | Mermaid |
| Deployment | Infrastructure | draw.io |

---

## System Context (C4 Level 1)

```mermaid
C4Context
    title System Context — École Platform

    Person(visitor, "Visitor", "Browses public website, views courses and trainers")
    Person(applicant, "Applicant", "Submits enrollment application")
    Person(admin, "Admin", "Manages platform content and reviews applications")
    Person(trainer, "Trainer", "Views assigned sessions and groups")

    System(platform, "École Platform", "Multilingual education management platform")
    System_Ext(email, "Email Service", "SMTP provider for notifications")

    Rel(visitor, platform, "Browses", "HTTPS")
    Rel(applicant, platform, "Submits application", "HTTPS")
    Rel(admin, platform, "Manages content", "HTTPS")
    Rel(trainer, platform, "Views sessions", "HTTPS")
    Rel(platform, email, "Sends notifications", "SMTP")
```

---

## Container Diagram (C4 Level 2)

```mermaid
C4Container
    title Container Diagram — École Platform

    Person(user, "User")

    Container(web, "Next.js Web App", "Next.js 16+, TypeScript", "SSR/ISR public site + Admin dashboard")
    Container(api, "Fastify API", "Fastify, TypeScript", "REST API, JWT auth, business logic")
    ContainerDb(db, "MySQL Database", "MySQL 8.0", "Persistent data storage")

    Rel(user, web, "Uses", "HTTPS :443")
    Rel(web, api, "API calls", "HTTPS :443/api/v1")
    Rel(api, db, "Reads/Writes", "Prisma ORM :3306")
```

---

## Application Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js
    participant A as Fastify API
    participant D as MySQL

    B->>N: GET /fr/courses
    N->>A: GET /api/v1/courses?locale=fr&isPublished=true
    A->>D: SELECT (Prisma query)
    D-->>A: Course rows
    A-->>N: { success: true, data: { items: [...] } }
    N-->>B: Rendered HTML (SSR)
```

---

## Generating ER Diagram

Use `prisma-erd-generator` or export from Prisma Studio:

```bash
cd apps/api
npx prisma-erd-generator
```

Or visualize at: https://dbdiagram.io (paste the schema)

---

## Storing Diagrams

- Save `.drawio` files in this directory for source control
- Export `.svg` or `.png` for rendering in documentation
- Embed Mermaid diagrams inline in Markdown files (rendered by GitHub)
