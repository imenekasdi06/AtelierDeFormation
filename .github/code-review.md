# Code Review

## Purpose

Code review is a quality gate and a knowledge-sharing opportunity. Every change to main/develop must pass review before merging.

---

## Review Checklist

### Architecture & Design
- [ ] Does the implementation follow the defined architectural layers?
- [ ] Is business logic in the service layer (not controllers, not repositories)?
- [ ] Are all Prisma queries in repositories only?
- [ ] Are there no circular dependencies?
- [ ] Is the code in the right layer / right file?
- [ ] Could any of this logic reuse an existing service, hook, or utility?

### Code Quality
- [ ] Are functions single-purpose and reasonably sized (< ~40 lines)?
- [ ] Are all names self-documenting (no `data`, `temp`, `obj`, `thing`)?
- [ ] Is there any duplicated logic that should be extracted?
- [ ] Is there any dead code or unused imports?
- [ ] Are there no magic numbers or hardcoded strings?

### TypeScript
- [ ] Is strict TypeScript used throughout?
- [ ] Are there any `any` types without justification?
- [ ] Are all function parameters and returns typed?
- [ ] Are types/interfaces defined in the correct location?

### Security
- [ ] Is all user input validated (Joi on backend, Zod on frontend)?
- [ ] Are protected routes authenticated and authorized?
- [ ] Are no secrets or credentials present in code?
- [ ] Are error messages safe (no stack traces, no SQL exposed)?
- [ ] Are there no SQL injection surfaces?
- [ ] Are no PII values logged?

### Performance
- [ ] Are there no N+1 database queries?
- [ ] Are only required fields selected from the database?
- [ ] Are parallel operations used where appropriate (`Promise.all`)?
- [ ] Are images using `next/image`?
- [ ] Are heavy components lazy-loaded?

### Accessibility
- [ ] Do new UI elements use semantic HTML?
- [ ] Are all interactive elements keyboard-accessible?
- [ ] Are form fields properly labeled with `htmlFor`?
- [ ] Are error messages linked via `aria-describedby`?
- [ ] Are images given meaningful `alt` text or `aria-hidden`?

### i18n
- [ ] Are all user-facing strings using i18n keys?
- [ ] Are new i18n keys added to all 4 locale files?
- [ ] Are RTL logical properties used in CSS?

### Testing
- [ ] Are unit tests added for new business logic?
- [ ] Are integration tests updated for new/changed routes?
- [ ] Do tests cover error cases, not just the happy path?
- [ ] Do tests pass locally?

### Error Handling
- [ ] Are errors thrown as `AppError` with a registered error code?
- [ ] Are all async states handled (loading, error, empty, success)?
- [ ] Is the global error handler handling unexpected errors?

### Documentation
- [ ] Are public functions/methods documented with JSDoc?
- [ ] Are complex algorithms explained with inline comments?
- [ ] Is the API documentation (Swagger) updated?
- [ ] Are governance docs updated if behavior changed?

---

## Review Process

1. **Author opens PR** with a clear description:
   - What changed and why
   - How to test it
   - Screenshots for UI changes
   - Link to issue/ticket

2. **Reviewer reads** the PR description before looking at code

3. **Reviewer applies this checklist** systematically

4. **Feedback levels**:
   - 🔴 **Blocker** — must be fixed before merge (violates rules, breaks functionality, security issue)
   - 🟡 **Suggestion** — should be addressed but discussion OK
   - 🟢 **Nit** — minor style/preference, author decides

5. **Author addresses** all blockers and responds to suggestions

6. **Reviewer re-reviews** changed files only

7. **Approved** → merge

---

## Reviewer Responsibilities

- Review within **24 hours** (business days)
- Be constructive — suggest, don't dictate
- Reference specific documentation when citing rules
- Approve only when all blockers are resolved
- Don't approve your own PR

---

## Self-Review Before Requesting Review

Before opening a PR, the author must verify:

```
git diff main...HEAD -- '*.ts' '*.tsx' | head -200
```

Walk through the diff with fresh eyes and apply the checklist above yourself. Fix what you find.
