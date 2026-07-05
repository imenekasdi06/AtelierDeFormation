# Business Logic Constraints

> These constraints represent real-world rules the platform MUST enforce at every layer:
> frontend (UX), backend (business rules), and database (integrity).
> Violating these constraints produces corrupt data. They are non-negotiable.

---

## Application Constraints

### AC-01 — One Active Application per Course per Email
A person may not submit more than one **PENDING or ACCEPTED** application for the same course.

```
UNIQUE constraint: (email, courseId) WHERE status IN ('PENDING', 'ACCEPTED')
```

- **Frontend**: Warn user if they submit a duplicate
- **Backend**: Check before inserting; throw `APPLICATION_ALREADY_EXISTS` (409)
- **Database**: Enforce via conditional unique index or service-level check

### AC-02 — Application Deadline
Applications can only be submitted **before the first session of the course starts**.

- **Backend**: Validate `session.startDate > now()` before accepting application
- **Frontend**: Hide/disable the application form if all sessions have started
- **Error code**: `APPLICATION_DEADLINE_PASSED` (422)

### AC-03 — Application Status Transitions
Status transitions must follow a strict machine:

```
PENDING → REVIEWED → ACCEPTED
PENDING → REVIEWED → REJECTED
```

Direct transitions like `PENDING → ACCEPTED` or `ACCEPTED → REJECTED` are **forbidden**.

- **Backend**: Validate transition in service layer before updating
- **Error code**: `INVALID_STATUS_TRANSITION` (422)

### AC-04 — Enrollment Requires Accepted Application
A student can only be enrolled in a group if their application status is `ACCEPTED`.

- **Backend**: Validate `application.status === 'ACCEPTED'` before creating enrollment
- **Error code**: `APPLICATION_NOT_ACCEPTED` (422)

---

## Session & Capacity Constraints

### SC-01 — Session Capacity
A session's total enrollment across all its groups cannot exceed `session.capacity`.

- **Backend**: Check `currentEnrollmentCount < session.capacity` before enrolling
- **Database**: No DB-level enforcement; must be checked in a transaction
- **Error code**: `SESSION_FULL` (422)

### SC-02 — Group Capacity
A group's enrollment cannot exceed `group.capacity`.

- **Backend**: Check `currentGroupEnrollmentCount < group.capacity` before enrolling
- **Error code**: `GROUP_FULL` (422)

### SC-03 — Session Date Integrity
`session.endDate` must be **after** `session.startDate`.

- **Frontend**: Validate with Zod
- **Backend**: Validate with Joi; throw `INVALID_SESSION_DATES` (400)
- **Database**: Consider a CHECK constraint

### SC-04 — Session Must Belong to Published Course
A session cannot be published unless its parent course is published.

- **Backend**: Validate `course.isPublished === true` before publishing session
- **Error code**: `COURSE_NOT_PUBLISHED` (422)

### SC-05 — Trainer Assignment
A trainer can only be assigned to a session if they are **active** (`trainer.isActive === true`).

- **Backend**: Validate before assignment
- **Error code**: `TRAINER_INACTIVE` (422)

---

## Course Constraints

### CC-01 — Slug Uniqueness
Course slugs are globally unique and URL-safe.

- **Pattern**: `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`
- **Database**: `UNIQUE` constraint on `courses.slug`
- **Error code**: `COURSE_SLUG_TAKEN` (409)

### CC-02 — Minimum Translations for Publishing
A course cannot be published without at least the **French** (`fr`) translation present.

- **Backend**: Validate before setting `isPublished = true`
- **Error code**: `COURSE_MISSING_TRANSLATION` (422)

### CC-03 — Cannot Delete Course with Active Sessions
A course that has sessions with future `startDate` cannot be soft-deleted.

- **Backend**: Check before deleting
- **Error code**: `COURSE_HAS_ACTIVE_SESSIONS` (409)

---

## User & Auth Constraints

### UC-01 — Email Uniqueness
User emails are unique across the entire `users` table.

- **Database**: `UNIQUE` constraint on `users.email`
- **Error code**: `EMAIL_ALREADY_TAKEN` (409)

### UC-02 — Password Strength
Passwords must be at least 8 characters, containing at least 1 uppercase letter and 1 digit.

- **Frontend**: Validate with Zod
- **Backend**: Validate with Joi before hashing
- **Pattern**: `/^(?=.*[A-Z])(?=.*\d).{8,}$/`

### UC-03 — Inactive User Cannot Authenticate
A user with `isActive = false` cannot log in.

- **Backend**: Check before issuing tokens
- **Error code**: `ACCOUNT_DISABLED` (403)

---

## Contact Form Constraints

### CF-01 — Rate Limit
Maximum 3 contact form submissions per hour per IP address.

- **Backend**: Fastify rate limit plugin per route
- **Error code**: HTTP 429 (Too Many Requests)

### CF-02 — Message Length
- Subject: max 200 characters
- Message: max 2000 characters

---

## Data Integrity Constraints

### DI-01 — Soft Delete Cascading
When a Course is soft-deleted:
1. All its Sessions are soft-deleted
2. All Groups in those Sessions are soft-deleted
3. Pending Applications are **rejected** (status → REJECTED) with a note

When a Trainer is soft-deleted:
1. Their `User.isActive` is set to `false`
2. Future Sessions using this trainer have their `trainerId` set to `null`

- **Backend**: Implement in a `prisma.$transaction()`

### DI-02 — Deleted Records Never Returned
All queries must include `WHERE deletedAt IS NULL` (or Prisma equivalent).

This is enforced by convention — every repository's `buildWhere()` method always adds `deletedAt: null`.

### DI-03 — Enrollment Uniqueness
A student (identified by `applicationId`) can only be enrolled once.

- **Database**: `UNIQUE` constraint on `enrollments.applicationId`

---

## Pagination Constraints

| Parameter | Type | Default | Min | Max |
|---|---|---|---|---|
| `page` | integer | `1` | `1` | — |
| `limit` | integer | `20` | `1` | `100` |

A request with `limit > 100` returns HTTP 400 `VALIDATION_ERROR`.

---

## File Upload Constraints (Trainer Photos)

| Rule | Value |
|---|---|
| Allowed MIME types | `image/jpeg`, `image/png`, `image/webp` |
| Allowed extensions | `.jpg`, `.jpeg`, `.png`, `.webp` |
| Max file size | 2 MB |
| Max dimensions | 2000×2000 px |
| Storage | `/uploads/trainers/` (outside public root in shared hosting) |
| Filename | UUID-based, never original name |

---

## Shared Hosting Constraints

### SH-01 — No Long-Running Background Jobs
Shared hosting does not support persistent background workers.

- Use Nodemailer synchronously (send on request, accept slight latency)
- No Redis queues, no Bull, no background workers
- Future: upgrade to VPS for queued email

### SH-02 — No Docker
Deploy as plain Node.js applications via the hosting panel (cPanel/Passenger or Plesk).

### SH-03 — Port Restrictions
The hosting panel assigns a port; use `process.env.PORT` always.

### SH-04 — Disk Write Access Limited to Designated Directories
Logs and uploads must go to designated writable directories, not the project root.

```
api/
├── logs/         ← log files
└── uploads/      ← file uploads (if needed)
```

### SH-05 — Environment Variables via `.env` or Hosting Panel
No secrets in code. Use `.env` file (git-ignored) or the hosting panel's environment variable manager.

### SH-06 — MySQL via Hosting Panel
Use the hosting panel's MySQL manager. Connection string from environment only.
