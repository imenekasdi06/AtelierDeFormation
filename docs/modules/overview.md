# Modules Overview

## Module Map

| Module | Backend | Frontend (Public) | Frontend (Admin) |
|---|---|---|---|
| Auth | ✅ Planned | — | ✅ Planned (login page) |
| Courses | ✅ Planned | ✅ Planned | ✅ Planned |
| Categories | ✅ Planned | — | ✅ Planned |
| Sessions | ✅ Planned | ✅ Planned | ✅ Planned |
| Groups | ✅ Planned | — | ✅ Planned |
| Trainers | ✅ Planned | ✅ Planned | ✅ Planned |
| Applications | ✅ Planned | ✅ Planned (form) | ✅ Planned |
| Contact | ✅ Planned | ✅ Planned | ✅ Planned |
| Dashboard | — | — | ✅ Planned |

---

## Module Descriptions

### Auth Module
Handles admin and trainer authentication. JWT-based with refresh token rotation. Role: ADMIN, TRAINER.

### Courses Module
Core content module. Each course has multilingual translations, belongs to a category, and contains multiple sessions. Admin can CRUD. Public can browse.

### Categories Module
Groups courses by subject area (e.g., Web Development, Data Science). Multilingual names. Admin-managed.

### Sessions Module
Scheduled instances of a course. Has a start date, end date, capacity, location, and assigned trainer. Can be published/unpublished.

### Groups Module
Sub-groups within a session. Students are assigned to groups after application acceptance. Has its own capacity.

### Trainers Module
Trainer profiles linked to user accounts. Has multilingual bio and title. Published profiles appear on the public website.

### Applications Module
Student enrollment requests. Public form (no auth). Workflow: PENDING → REVIEWED → ACCEPTED/REJECTED. Triggers email notifications.

### Contact Module
Public contact form. Messages stored in DB and notified to admin via email.

### Dashboard Module
Admin-only analytics. KPIs: total courses, active sessions, pending applications, recent activity. Charts via Recharts.

---

## Module Dependencies

```
Applications → Courses (applicant selects a course)
Applications → Enrollments → Groups (after acceptance)
Sessions → Courses (session belongs to course)
Sessions → Trainers (session has a trainer)
Groups → Sessions (group belongs to session)
Trainers → Users (trainer is linked to a user account)
```

## Adding a New Module

Follow the `.github/module-template.md` and `.github/feature-template.md` guides step by step.
