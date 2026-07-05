# Database Schema Documentation

## Overview

The database uses MySQL managed via Prisma ORM. All schema definitions are in `apps/api/prisma/schema.prisma`.

## Entity Relationship Summary

```
User (1) ──── (0..1) Trainer
Trainer (1) ── (0..N) TrainerTranslation
Trainer (1) ── (0..N) Session

Category (1) ── (0..N) CategoryTranslation
Category (1) ── (0..N) Course

Course (1) ── (1..N) CourseTranslation
Course (1) ── (0..N) Session
Course (1) ── (0..N) Application

Session (1) ── (0..N) Group
Group (1) ── (0..N) Enrollment

Application (1) ── (0..1) Enrollment

User (1) ── (0..N) RefreshToken
```

## Tables

| Table | Description |
|---|---|
| `users` | Admin and trainer accounts |
| `refresh_tokens` | JWT refresh tokens (for revocation) |
| `trainers` | Trainer profiles linked to users |
| `trainer_translations` | Multilingual trainer content |
| `categories` | Course categories |
| `category_translations` | Multilingual category names |
| `courses` | Course definitions |
| `course_translations` | Multilingual course content |
| `sessions` | Scheduled runs of a course |
| `groups` | Student groups within a session |
| `applications` | Student enrollment applications |
| `enrollments` | Accepted application → group assignment |
| `contact_messages` | Public contact form submissions |

## Key Design Decisions

### Translation Tables
Multilingual content uses separate translation tables (not JSON columns) to:
- Enable type-safe queries with Prisma's `select`
- Allow indexing on translated fields
- Avoid parsing overhead

### Soft Deletes
Entities with `deletedAt` are soft-deleted rather than hard-deleted to:
- Preserve audit history
- Allow data recovery
- Maintain referential integrity

Soft-deleted records must always be filtered: `where: { deletedAt: null }`.

### CUIDs
All primary keys use `cuid()` (collision-resistant unique identifiers) to:
- Avoid exposing auto-increment IDs (enumeration attack prevention)
- Support distributed generation if needed

## Migration Commands

```bash
# Development
npx prisma migrate dev --name <description>

# Production
npx prisma migrate deploy

# View migration status
npx prisma migrate status

# Generate client after schema change
npx prisma generate
```

## Seed Data

Development seed script: `apps/api/prisma/seed.ts`

```bash
npx prisma db seed
```

Creates:
- 1 admin user
- Sample categories (fr/ar/kab/en)
- Sample courses with translations
- Sample trainer profiles
