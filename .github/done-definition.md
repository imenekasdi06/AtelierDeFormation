# Definition of Done

A feature or bug fix is considered **DONE** only when ALL of the following are true.

---

## Implementation

- [ ] Feature works correctly against all defined acceptance criteria
- [ ] All edge cases are handled (empty input, max values, invalid states)
- [ ] No TODO / FIXME left in code
- [ ] No dead code, unused imports, or commented-out blocks
- [ ] No `console.log` statements
- [ ] No hardcoded strings, magic numbers, or environment values

## Architecture

- [ ] Code follows the defined architectural layer structure
- [ ] No business logic outside services
- [ ] No Prisma queries outside repositories
- [ ] No API calls inside React components (RTK Query only)
- [ ] No circular dependencies introduced
- [ ] No code imported from the other project (`ecole-web` ↔ `ecole-api`)

## Business Constraints (`.github/constraints.md`)

- [ ] Relevant constraints from `constraints.md` are enforced in service layer
- [ ] Status transition rules validated (if feature touches `ApplicationStatus`)
- [ ] Capacity limits checked inside a DB transaction (if enrollment/session related)
- [ ] Duplicate prevention enforced at application level AND verified at DB level
- [ ] Unit tests cover every constraint boundary (happy path + rejection path)

## Type Safety

- [ ] TypeScript compiles with `--noEmit` (zero errors) in both projects
- [ ] No `any` types introduced without explicit justification
- [ ] All new interfaces and types properly defined (locally in each project)
- [ ] Zod v4 schemas use `import * as z from 'zod'`

## Validation

- [ ] Backend: Joi schema validates all inputs
- [ ] Frontend: Zod schema validates all form fields
- [ ] Validation error messages are user-friendly and localized

## Error Handling

- [ ] All errors use `AppError` with registered codes
- [ ] No internal details exposed to clients
- [ ] Frontend handles loading, error, empty, and success states

## Security

- [ ] Auth/authorization on all protected routes
- [ ] Input sanitized against XSS
- [ ] No SQL injection surface
- [ ] No secrets in code

## Internationalization

- [ ] All user-facing strings use i18n keys
- [ ] New translation keys exist in all 4 locale files (`fr`, `ar`, `kab`, `en`)
- [ ] RTL layout works correctly for Arabic

## Performance

- [ ] No N+1 DB queries
- [ ] Only required fields selected from the database
- [ ] Images use `next/image`
- [ ] No obvious bundle size regressions

## Accessibility

- [ ] Semantic HTML used
- [ ] All interactive elements keyboard-navigable
- [ ] Form fields properly labeled
- [ ] Error messages linked with `aria-describedby`
- [ ] No `axe` violations (automated check)

## SEO (public pages only)

- [ ] `<title>` and `<meta description>` set
- [ ] Open Graph tags present
- [ ] Canonical URL set
- [ ] JSON-LD structured data added (where applicable)

## Testing

- [ ] Unit tests written for new business logic
- [ ] Integration tests cover new/changed API routes
- [ ] Tests cover error paths, not just happy path
- [ ] All tests pass (`npm test`)
- [ ] Code coverage ≥ 80% on services

## Code Review

- [ ] PR opened with description, testing steps, and screenshots (UI)
- [ ] At least 1 approval from a reviewer
- [ ] All blocker comments resolved
- [ ] Self-review completed before requesting review

## CI/CD

- [ ] All CI checks pass (lint, type check, tests)
- [ ] No merge conflicts
- [ ] Branch up to date with target branch

## Documentation

- [ ] New API endpoints documented in Swagger (auto via Joi schema)
- [ ] JSDoc on all new public functions
- [ ] Governance docs updated if architectural decisions changed
- [ ] README updated if setup steps changed

---

> A feature is NOT done if it only works on the happy path, only works in one locale, only works for one role, or only works locally.
