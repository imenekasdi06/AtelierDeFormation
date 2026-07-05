# Database Guidelines

## Technology

- **MySQL** (managed via **Prisma ORM**)
- All schema changes go through Prisma migrations — never raw SQL ALTER TABLE in production
- All queries written exclusively in Repository layer

## Schema Design Principles

1. **Explicit naming** — table names and columns are descriptive and consistent
2. **Soft deletes** — use `deletedAt DateTime?` rather than hard deletes for entities
3. **Audit fields** — every entity includes `createdAt`, `updatedAt`
4. **Multilingual content** — use translation tables, not JSON columns
5. **Enums** — define status fields as Prisma enums for type safety
6. **Indexes** — explicit indexes on all FK columns, search columns, and slug fields

## Entity Conventions

### Standard Audit Fields (all tables)
```prisma
id        String   @id @default(cuid())
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
deletedAt DateTime?
```

### Naming
| Object | Convention | Example |
|---|---|---|
| Table | PascalCase | `Course`, `SessionGroup` |
| Column | camelCase | `firstName`, `courseId` |
| FK column | `{relation}Id` | `courseId`, `trainerId` |
| Index | `{table}_{column(s)}_idx` | `course_slug_idx` |
| Unique | `{table}_{column(s)}_key` | `course_slug_key` |
| Enum | PascalCase | `ApplicationStatus` |
| Enum value | SCREAMING_SNAKE_CASE | `PENDING`, `ACCEPTED` |

## Core Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// ─── Enums ───────────────────────────────────────────────────

enum Locale {
  fr
  ar
  kab
  en
}

enum ApplicationStatus {
  PENDING
  REVIEWED
  ACCEPTED
  REJECTED
}

enum UserRole {
  ADMIN
  TRAINER
}

// ─── Users (Admin + Trainers) ────────────────────────────────

model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  role         UserRole  @default(TRAINER)
  firstName    String
  lastName     String
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  deletedAt    DateTime?

  trainer      Trainer?
  refreshTokens RefreshToken[]

  @@index([email])
  @@map("users")
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  expiresAt DateTime
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("refresh_tokens")
}

// ─── Trainers ────────────────────────────────────────────────

model Trainer {
  id          String    @id @default(cuid())
  userId      String    @unique
  bio         String?   @db.Text
  photoUrl    String?
  isPublished Boolean   @default(false)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?

  user         User      @relation(fields: [userId], references: [id])
  translations TrainerTranslation[]
  sessions     Session[]

  @@map("trainers")
}

model TrainerTranslation {
  id          String  @id @default(cuid())
  trainerId   String
  locale      Locale
  displayName String
  title       String
  bio         String? @db.Text

  trainer     Trainer @relation(fields: [trainerId], references: [id], onDelete: Cascade)

  @@unique([trainerId, locale])
  @@map("trainer_translations")
}

// ─── Categories ──────────────────────────────────────────────

model Category {
  id        String    @id @default(cuid())
  slug      String    @unique
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  translations CategoryTranslation[]
  courses      Course[]

  @@map("categories")
}

model CategoryTranslation {
  id         String   @id @default(cuid())
  categoryId String
  locale     Locale
  name       String

  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  @@unique([categoryId, locale])
  @@map("category_translations")
}

// ─── Courses ─────────────────────────────────────────────────

model Course {
  id          String    @id @default(cuid())
  slug        String    @unique
  categoryId  String?
  durationHours Int?
  level       String?
  isPublished Boolean   @default(false)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?

  category     Category? @relation(fields: [categoryId], references: [id])
  translations CourseTranslation[]
  sessions     Session[]
  applications Application[]

  @@index([slug])
  @@index([categoryId])
  @@map("courses")
}

model CourseTranslation {
  id          String  @id @default(cuid())
  courseId    String
  locale      Locale
  title       String
  description String  @db.Text
  objectives  String? @db.Text
  prerequisites String? @db.Text

  course      Course  @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@unique([courseId, locale])
  @@map("course_translations")
}

// ─── Sessions ────────────────────────────────────────────────

model Session {
  id          String    @id @default(cuid())
  courseId    String
  trainerId   String?
  startDate   DateTime
  endDate     DateTime
  capacity    Int
  location    String?
  isPublished Boolean   @default(false)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?

  course      Course    @relation(fields: [courseId], references: [id])
  trainer     Trainer?  @relation(fields: [trainerId], references: [id])
  groups      Group[]

  @@index([courseId])
  @@index([trainerId])
  @@map("sessions")
}

// ─── Groups ──────────────────────────────────────────────────

model Group {
  id        String    @id @default(cuid())
  sessionId String
  name      String
  capacity  Int
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  session     Session      @relation(fields: [sessionId], references: [id])
  enrollments Enrollment[]

  @@index([sessionId])
  @@map("groups")
}

// ─── Applications ────────────────────────────────────────────

model Application {
  id          String            @id @default(cuid())
  courseId    String
  firstName   String
  lastName    String
  email       String
  phone       String?
  message     String?           @db.Text
  status      ApplicationStatus @default(PENDING)
  reviewedAt  DateTime?
  reviewNote  String?           @db.Text
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt

  course      Course            @relation(fields: [courseId], references: [id])
  enrollment  Enrollment?

  @@index([courseId])
  @@index([status])
  @@index([email])
  @@map("applications")
}

// ─── Enrollments ─────────────────────────────────────────────

model Enrollment {
  id            String      @id @default(cuid())
  applicationId String      @unique
  groupId       String
  enrolledAt    DateTime    @default(now())

  application   Application @relation(fields: [applicationId], references: [id])
  group         Group       @relation(fields: [groupId], references: [id])

  @@index([groupId])
  @@map("enrollments")
}

// ─── Contact Messages ─────────────────────────────────────────

model ContactMessage {
  id        String   @id @default(cuid())
  name      String
  email     String
  subject   String
  message   String   @db.Text
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([isRead])
  @@map("contact_messages")
}
```

## Migration Workflow

```bash
# Create a new migration
npx prisma migrate dev --name add_course_level

# Apply migrations in production
npx prisma migrate deploy

# Reset dev database (DANGEROUS — dev only)
npx prisma migrate reset

# Generate Prisma client after schema change
npx prisma generate
```

## Query Rules

### Always Select Required Fields Only
```typescript
// ✅ CORRECT
prisma.course.findMany({
  select: {
    id: true,
    slug: true,
    translations: { where: { locale }, select: { title: true } },
    _count: { select: { sessions: true } },
  },
});

// ❌ WRONG — over-fetches everything
prisma.course.findMany();
```

### No N+1 Queries
```typescript
// ✅ CORRECT — include related data in one query
prisma.session.findMany({
  include: {
    course: { select: { id: true, slug: true } },
    trainer: { select: { id: true, user: { select: { firstName: true, lastName: true } } } },
    _count: { select: { groups: true } },
  },
});

// ❌ WRONG — N+1
const sessions = await prisma.session.findMany();
for (const session of sessions) {
  session.course = await prisma.course.findUnique({ where: { id: session.courseId } });
}
```

### Transactions for Multi-Table Operations
```typescript
// ✅ CORRECT
await prisma.$transaction(async (tx) => {
  const enrollment = await tx.enrollment.create({ data: { applicationId, groupId } });
  await tx.application.update({
    where: { id: applicationId },
    data: { status: 'ACCEPTED' },
  });
  return enrollment;
});
```

### Soft Deletes
```typescript
// ✅ CORRECT — soft delete
await prisma.course.update({
  where: { id },
  data: { deletedAt: new Date() },
});

// ✅ Always filter out soft-deleted records
prisma.course.findMany({
  where: { deletedAt: null, ...otherFilters },
});
```

## Indexes

Add indexes for:
- All foreign key columns (Prisma does NOT auto-add FK indexes in MySQL)
- Columns used in `WHERE` clauses
- Columns used in `ORDER BY` on large tables
- `slug` fields (unique + frequent lookups)
- `status` enum fields (frequent filtering)
- `email` on user-facing tables (lookups + uniqueness)
