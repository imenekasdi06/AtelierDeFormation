# Testing

## Philosophy

- Tests are a first-class citizen, not an afterthought
- Write tests for every feature — unit, integration, and E2E
- Tests must run in CI before any merge
- Code coverage target: **80% minimum** on business logic (services, repositories)
- Use **Vitest 4.1.9** for both frontend and backend unit/integration tests
- Use **Playwright** for E2E tests

---

## Test Pyramid

```
         /\
        /E2E\          ← Few, slow, catch user flows (Playwright)
       /------\
      /  Integ. \      ← Medium, catch layer contracts (Vitest)
     /------------\
    /    Unit       \  ← Many, fast, catch business logic (Vitest)
   /________________\
```

---

## Test Setup (`ecole-api/`)

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/services/**', 'src/repositories/**'],
      thresholds: { lines: 80, functions: 80 },
    },
    setupFiles: ['./src/__tests__/setup.ts'],
  },
});
```

## Test Setup (`ecole-web/`)

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      thresholds: { lines: 70 },
    },
  },
});
``` (`ecole-api/`)

### Unit Tests — Services

Test business logic in isolation. Mock all dependencies (repositories, external services).

```typescript
// src/services/__tests__/course.service.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CourseService } from '../course.service';
import { AppError } from '../../utils/app-error';

// Mock the repository
const mockCourseRepo = {
  findBySlug: vi.fn(),
  create: vi.fn(),
  findById: vi.fn(),
  softDelete: vi.fn(),
};

describe('CourseService', () => {
  let service: CourseService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new CourseService(mockCourseRepo as any);
  });

  describe('create', () => {
    it('throws COURSE_SLUG_TAKEN when slug exists', async () => {
      mockCourseRepo.findBySlug.mockResolvedValue({ id: 'existing-id' });

      await expect(service.create({ slug: 'web-dev', translations: [] }))
        .rejects
        .toThrow(expect.objectContaining({ code: 'COURSE_SLUG_TAKEN', statusCode: 409 }));
    });

    it('creates course when slug is unique', async () => {
      mockCourseRepo.findBySlug.mockResolvedValue(null);
      mockCourseRepo.create.mockResolvedValue({ id: 'new-id', slug: 'web-dev' });

      const result = await service.create({ slug: 'web-dev', translations: [] });
      expect(result.id).toBe('new-id');
      expect(mockCourseRepo.create).toHaveBeenCalledOnce();
    });
  });

  describe('delete', () => {
    it('throws COURSE_NOT_FOUND when course does not exist', async () => {
      mockCourseRepo.findById.mockResolvedValue(null);

      await expect(service.delete('nonexistent-id'))
        .rejects
        .toThrow(expect.objectContaining({ code: 'COURSE_NOT_FOUND', statusCode: 404 }));
    });
  });
});
```

### Integration Tests — Routes

Test the full request/response cycle against a real test database.

```typescript
// src/routes/__tests__/course.routes.test.ts
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { buildApp } from '../../app';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../../plugins/prisma.plugin';

let app: FastifyInstance;
let adminToken: string;

beforeAll(async () => {
  app = await buildApp();
  await app.ready();
  // Obtain auth token for tests
  adminToken = await getTestAdminToken(app);
});

afterAll(async () => {
  await app.close();
});

beforeEach(async () => {
  // Clean test data before each test
  await prisma.course.deleteMany({ where: { slug: { startsWith: 'test-' } } });
});

describe('GET /api/v1/courses', () => {
  it('returns 200 with paginated courses', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/courses?locale=fr',
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('items');
    expect(body.data).toHaveProperty('total');
  });

  it('returns 400 when limit exceeds 100', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/courses?limit=999',
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/v1/courses', () => {
  it('returns 401 when not authenticated', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/courses',
      payload: { slug: 'test-course' },
    });
    expect(res.statusCode).toBe(401);
  });

  it('returns 400 on invalid body', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/courses',
      headers: { authorization: `Bearer ${adminToken}` },
      payload: {},
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('VALIDATION_ERROR');
  });

  it('creates course and returns 201', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/courses',
      headers: { authorization: `Bearer ${adminToken}` },
      payload: {
        slug: 'test-web-dev',
        translations: [{ locale: 'fr', title: 'Développement Web', description: 'Apprenez le développement web moderne avec les derniers outils.' }],
      },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().data.id).toBeDefined();
  });

  it('returns 409 when slug already exists', async () => {
    // First creation
    await app.inject({ method: 'POST', url: '/api/v1/courses', headers: { authorization: `Bearer ${adminToken}` }, payload: { slug: 'test-duplicate', translations: [{ locale: 'fr', title: 'Test', description: 'Description test pour ce cours unique.' }] } });

    // Duplicate
    const res = await app.inject({ method: 'POST', url: '/api/v1/courses', headers: { authorization: `Bearer ${adminToken}` }, payload: { slug: 'test-duplicate', translations: [{ locale: 'fr', title: 'Test 2', description: 'Description test pour ce cours duplique.' }] } });
    expect(res.statusCode).toBe(409);
    expect(res.json().error.code).toBe('COURSE_SLUG_TAKEN');
  });
});
```

### Business Constraint Tests

Test every constraint in `.github/constraints.md`:

```typescript
// src/services/__tests__/application.service.test.ts
describe('ApplicationService - Status Transitions', () => {
  it('throws INVALID_STATUS_TRANSITION on direct PENDING → ACCEPTED', async () => {
    mockApplicationRepo.findById.mockResolvedValue({ status: 'PENDING' });

    await expect(service.updateStatus('id', 'ACCEPTED'))
      .rejects
      .toThrow(expect.objectContaining({ code: 'INVALID_STATUS_TRANSITION' }));
  });

  it('allows PENDING → REVIEWED', async () => {
    mockApplicationRepo.findById.mockResolvedValue({ status: 'PENDING' });
    mockApplicationRepo.update.mockResolvedValue({ status: 'REVIEWED' });

    await expect(service.updateStatus('id', 'REVIEWED')).resolves.not.toThrow();
  });
});

describe('ApplicationService - Capacity', () => {
  it('throws SESSION_FULL when session is at capacity', async () => {
    mockSessionRepo.findById.mockResolvedValue({ capacity: 20 });
    mockEnrollmentRepo.countBySession.mockResolvedValue(20);

    await expect(service.enroll('applicationId', 'groupId'))
      .rejects
      .toThrow(expect.objectContaining({ code: 'SESSION_FULL' }));
  });
});
```

---

## Frontend Testing (`ecole-web/`)

### Unit Tests — Hooks

```typescript
// features/courses/__tests__/useCourseList.test.ts
import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useCourseList } from '../hooks/useCourseList';
import { server } from '../../__mocks__/server';
import { http, HttpResponse } from 'msw';  // msw v2

it('returns courses on success', async () => {
  server.use(
    http.get('/api/v1/courses', () =>
      HttpResponse.json({ success: true, data: { items: [mockCourse], total: 1, page: 1, limit: 20 } })
    )
  );

  const { result } = renderHook(() => useCourseList({ locale: 'fr', page: 1, limit: 20 }), {
    wrapper: ReduxProvider,
  });

  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(result.current.courses).toHaveLength(1);
});
```

### Component Tests

```tsx
// features/courses/components/__tests__/CourseCard.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CourseCard } from '../CourseCard';

it('renders course title', () => {
  render(<CourseCard course={mockCourse} />);
  expect(screen.getByRole('heading', { name: /développement web/i })).toBeInTheDocument();
});

it('shows loading skeleton when isLoading', () => {
  render(<CourseCard course={mockCourse} isLoading />);
  expect(screen.getByTestId('course-skeleton')).toBeInTheDocument();
});
```

### Form Tests

```tsx
import userEvent from '@testing-library/user-event';

it('shows validation error on empty submit', async () => {
  const user = userEvent.setup();
  render(<CourseForm />);
  await user.click(screen.getByRole('button', { name: /créer/i }));
  expect(await screen.findByText(/le titre est requis/i)).toBeInTheDocument();
});
```

---

## E2E Tests (Playwright)

```typescript
// e2e/courses.spec.ts
import { test, expect } from '@playwright/test';

test('visitor can browse public courses', async ({ page }) => {
  await page.goto('/fr/courses');
  await expect(page.getByRole('heading', { name: /formations/i })).toBeVisible();
  await expect(page.getByTestId('course-card')).toHaveCount(3);
});

test('applicant can submit enrollment form', async ({ page }) => {
  await page.goto('/fr/courses/developpement-web');
  await page.getByRole('link', { name: /s'inscrire/i }).click();
  await page.fill('[name="firstName"]', 'Amira');
  await page.fill('[name="lastName"]', 'Benali');
  await page.fill('[name="email"]', 'amira@example.com');
  await page.getByRole('button', { name: /envoyer/i }).click();
  await expect(page.getByText(/votre candidature a été envoyée/i)).toBeVisible();
});

test('duplicate application shows error', async ({ page }) => {
  // First submission succeeds
  await submitApplication(page, 'amira@example.com', 'developpement-web');
  // Second submission from same email for same course is rejected
  await submitApplication(page, 'amira@example.com', 'developpement-web');
  await expect(page.getByText(/candidature déj\u00e0 soumise/i)).toBeVisible();
});
```

---

## Test Data

### Factories

```typescript
// src/__tests__/factories/course.factory.ts  (ecole-api)
import { faker } from '@faker-js/faker/locale/fr';

export function createMockCourse(overrides = {}): Course {
  return {
    id: faker.string.uuid(),
    slug: `test-${faker.helpers.slugify(faker.lorem.words(3)).toLowerCase()}`,
    isPublished: true,
    durationHours: faker.number.int({ min: 10, max: 200 }),
    translations: [
      {
        locale: 'fr',
        title: faker.lorem.sentence(4),
        description: faker.lorem.paragraph(),
      },
    ],
    ...overrides,
  };
}
```

### Test Database

- Use a separate test database (`ecole_test`) — never run tests against dev/prod DB
- Environment: `DATABASE_URL` in `.env.test`
- Run `prisma migrate deploy` before test suite
- Clean test data per test using `beforeEach` with `prisma.{model}.deleteMany({ where: { slug: { startsWith: 'test-' } } })`

---

## Test Organization

```
ecole-api/src/
├── services/
│   └── __tests__/
│       ├── course.service.test.ts
│       ├── application.service.test.ts   ← tests all constraints
│       └── session.service.test.ts       ← capacity tests
├── repositories/
│   └── __tests__/
│       └── course.repository.test.ts
└── routes/
    └── __tests__/
        └── course.routes.test.ts

ecole-web/
├── features/courses/
│   ├── components/__tests__/
│   ├── hooks/__tests__/
│   └── schemas/__tests__/
└── e2e/
    ├── courses.spec.ts
    ├── applications.spec.ts
    └── admin.spec.ts
```

---

## CI Requirements

Every pull request must pass:
- [ ] All unit tests (`vitest run`)
- [ ] All integration tests
- [ ] Type check (`tsc --noEmit`) in both projects
- [ ] Lint (`eslint`)
- [ ] Code coverage ≥ 80% on services
- [ ] E2E smoke tests (on staging)
- [ ] All business constraints tested (see `.github/constraints.md`)
