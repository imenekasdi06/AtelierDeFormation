# Accessibility

## Standard

**WCAG 2.1 Level AA** compliance is required for all public-facing pages.

---

## Semantic HTML

Always use the correct HTML element for its intended purpose:

```tsx
// ✅ CORRECT — semantic landmark elements
<header>...</header>
<nav aria-label="Main navigation">...</nav>
<main>
  <article>...</article>
  <aside>...</aside>
</main>
<footer>...</footer>

// ❌ WRONG — div soup
<div class="header">...</div>
<div class="nav">...</div>
```

Heading hierarchy must be sequential (no skipping levels):
```tsx
// ✅ CORRECT
<h1>Nos formations</h1>
  <h2>Développement Web</h2>
    <h3>Objectifs</h3>

// ❌ WRONG — skips h2
<h1>Nos formations</h1>
  <h3>Développement Web</h3>
```

---

## Keyboard Navigation

- All interactive elements must be focusable and operable via keyboard
- Tab order must be logical (follows visual reading order)
- Custom interactive components (dropdowns, modals, accordions) must follow **ARIA Design Patterns**
- Visible focus indicators required — never `outline: none` without a custom replacement

```tsx
// ✅ CORRECT — custom focus style
className="focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
```

---

## Images & Media

```tsx
// ✅ Meaningful image — descriptive alt text
<Image src={trainer.photo} alt={`Photo de ${trainer.name}, formateur en développement web`} />

// ✅ Decorative image — hide from screen readers
<Image src="/divider.svg" alt="" role="presentation" aria-hidden="true" />

// ✅ Icons with text labels — icon is decorative
<Button>
  <PlusIcon aria-hidden="true" />
  <span>Ajouter une formation</span>
</Button>

// ✅ Icon-only button — label required
<Button aria-label="Supprimer la formation">
  <TrashIcon aria-hidden="true" />
</Button>
```

---

## Forms

```tsx
// ✅ CORRECT — label associated with input
<div>
  <label htmlFor="email">Adresse e-mail</label>
  <input
    id="email"
    type="email"
    aria-required="true"
    aria-invalid={!!errors.email}
    aria-describedby={errors.email ? 'email-error' : undefined}
  />
  {errors.email && (
    <p id="email-error" role="alert" className="text-destructive">
      {errors.email.message}
    </p>
  )}
</div>

// ❌ WRONG — no label, placeholder as label
<input type="email" placeholder="Adresse e-mail" />
```

Required fields:
```tsx
<label htmlFor="name">
  Nom <span aria-hidden="true">*</span>
  <span className="sr-only">(requis)</span>
</label>
```

---

## ARIA

Use ARIA only when native HTML semantics are insufficient:

```tsx
// Loading state
<div aria-live="polite" aria-busy={isLoading}>
  {isLoading ? <Skeleton /> : <DataList />}
</div>

// Modal
<dialog
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  aria-describedby="modal-description"
>
  <h2 id="modal-title">Confirmer la suppression</h2>
  <p id="modal-description">Cette action est irréversible.</p>
</dialog>

// Expandable section
<button
  aria-expanded={isOpen}
  aria-controls="course-details"
>
  Voir les détails
</button>
<div id="course-details" hidden={!isOpen}>...</div>
```

---

## Color & Contrast

Minimum contrast ratios:
- Normal text (< 18pt): **4.5:1**
- Large text (≥ 18pt or ≥ 14pt bold): **3:1**
- UI components and focus indicators: **3:1**

Rules:
- Never convey information by color alone
- Provide icons or labels alongside color-coded status indicators

```tsx
// ✅ CORRECT — status communicated by text + color
<Badge variant="success">
  <CheckIcon aria-hidden="true" />
  Acceptée
</Badge>

// ❌ WRONG — status conveyed by color only
<span className="bg-green-500 rounded-full w-3 h-3" />
```

---

## RTL (Arabic Support)

```tsx
// Use CSS logical properties for RTL compatibility
// ✅ CORRECT
<div className="ms-4 ps-6 border-s">  // margin-inline-start, padding-inline-start, border-inline-start

// ❌ WRONG — breaks in RTL
<div className="ml-4 pl-6 border-l">
```

The `dir="rtl"` attribute on `<html>` is set based on locale (see i18n.md).

---

## Focus Management

### Modals
```typescript
// Focus first interactive element on modal open
useEffect(() => {
  if (isOpen) {
    firstFocusableRef.current?.focus();
  }
}, [isOpen]);

// Return focus to trigger on modal close
useEffect(() => {
  if (!isOpen) {
    triggerRef.current?.focus();
  }
}, [isOpen]);
```

### Route Changes
Next.js App Router handles focus on navigation. Announce page title changes for screen readers:

```tsx
// Set meaningful <title> on every page (see seo.md)
```

---

## Screen Reader Testing

Before releasing any page, test with:
- **NVDA + Firefox** (Windows)
- **JAWS + Chrome** (Windows)
- **VoiceOver + Safari** (macOS / iOS)
- **TalkBack** (Android)

---

## Automated Accessibility Checks

- Run `axe-core` in component tests (via `jest-axe`)
- Run `axe` in Playwright E2E tests
- Use ESLint plugin `eslint-plugin-jsx-a11y`

```typescript
// In component tests
import { axe, toHaveNoViolations } from 'jest-axe';
expect.extend(toHaveNoViolations);

it('has no accessibility violations', async () => {
  const { container } = render(<CourseCard course={mockCourse} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```
