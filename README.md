# Lady Academy — Plateforme de Formation Féminine

Lady Academy is a premium women-focused training academy platform for Bejaia. The codebase is organized as a monorepo containing a Fastify backend API and a Next.js public/admin frontend.

```
ecole/
├── ecole-api/   # Fastify 5.10.0 REST API (Runs on port 3001)
├── ecole-web/   # Next.js 16.2.10 Frontend (Runs on port 3000)
└── docs/        # Technical docs and guides
```

---

## 🚀 Quick Start (Local Setup)

To get the entire application up and running locally, follow these steps:

### 1. Prerequisites
Make sure you have the following installed on your machine:
* **Node.js** v20+ LTS
* **npm** v10+
* **MySQL** v8.0+

---

### 2. Backend Setup (`ecole-api/`)

1. **Install Dependencies**:
   ```bash
   cd ecole-api
   npm install
   ```

2. **Configure Environment**:
   Create a `.env` file (you can copy `.env.example`):
   ```bash
   cp .env.example .env
   ```
   Configure your local MySQL connection in `.env`:
   ```env
   DATABASE_URL="mysql://root:yourpassword@localhost:3306/ecole_dev"
   JWT_SECRET="generate-a-long-random-string-here"
   JWT_REFRESH_SECRET="generate-another-long-random-string-here"
   ```

3. **Database Setup & Migrations**:
   Run the initial database setup. This creates the database structure, runs migrations, generates the Prisma client, and seeds mock records:
   ```bash
   # Create database tables and apply migrations
   npx prisma migrate dev --name init

   # Seed initial categories, courses, admin, and trainers
   npm run db:seed
   ```

4. **Start the API Server**:
   ```bash
   npm run dev
   # Server starts on http://localhost:3001
   # API Documentation (Swagger) is available at http://localhost:3001/documentation
   ```

---

### 3. Frontend Setup (`ecole-web/`)

1. **Install Dependencies**:
   ```bash
   cd ../ecole-web
   npm install
   ```

2. **Configure Environment**:
   Create a `.env.local` file (copy `.env.example`):
   ```bash
   cp .env.example .env.local
   ```

3. **Start the Next.js Dev Server**:
   ```bash
   npm run dev
   # Web app starts on http://localhost:3000
   ```

---

## 🗄️ Database & Migrations Workflow (Prisma)

We use **Prisma ORM** with **MySQL** for schema modeling, data queries, and migrations.

### Best Practices for DB Migrations
> [!IMPORTANT]
> Never modify the database tables manually. Always edit the `prisma/schema.prisma` file and use the Prisma migration CLI.

* **Development (Adding changes)**:
  When you modify `prisma/schema.prisma`, run the following command to generate a migration file and apply it to your local database:
  ```bash
  npx prisma migrate dev --name <describe-change>
  ```
  This creates a SQL file under `prisma/migrations/<timestamp>_<name>/migration.sql` which tracks the change in git.

* **Applying Existing Migrations**:
  If you pull new code containing new migrations from git, run:
  ```bash
  npx prisma migrate dev
  ```

* **Resetting Database**:
  If your schema and database get out of sync (drift) or you want to start fresh with clean seeded data:
  ```bash
  npx prisma migrate reset --force
  ```
  *(This drops all tables, applies all migrations from scratch, and runs the seed script).*

* **Production Deployment**:
  To safely apply migrations on a production database without running dev checks, use:
  ```bash
  npx prisma migrate deploy
  ```

---

## 🛠️ How to Add Features & Scale the App

### 1. Database & Schema Expansion
1. Add your new models or update relationships in `ecole-api/prisma/schema.prisma`.
2. Generate the migration and update your local DB:
   ```bash
   npx prisma migrate dev --name add-my-new-table
   ```
3. The Prisma Client will regenerate automatically. If needed manually, run:
   ```bash
   npx prisma generate
   ```

### 2. Backend Architecture (Repositories & Services)
Our backend follows a clean Repository-Service pattern:
* **Repository**: Direct database queries (`ecole-api/src/repositories/`). Inherit database context here.
* **Service**: Business logic validation, permission checks, errors throwing (`ecole-api/src/services/`).
* **Controller/Routes**: Route registration, validation schemas using Zod, HTTP request/response handlers (`ecole-api/src/routes/`).

To add a new endpoint:
1. Define request/response validation schemas in `src/schemas/`.
2. Create repository methods, service layer tasks, and wire them up in routes.

### 3. Frontend Architecture & RTK Query
* **API Slice**: Add endpoints to RTK Query slices in `ecole-web/src/store/api/` (e.g. `courses-api.ts`).
* **Global State**: For global UI/session states, use Zustand slices (`ecole-web/src/store/slices/`).
* **Components**: Put reusable interface elements under `src/components/ui/` and feature-specific views under `src/features/<feature-name>/components/`.

### 4. Internationalization (i18n)
We use `next-intl` to support English (`en`), French (`fr`), Arabic (`ar`), and Kabyle (`kab`).
* Add new copy strings to json files under `ecole-web/messages/[locale]/*.json`.
* Always use translated keys in views using `const t = useTranslations('namespace'); t('key');`.

---

## 🎨 Theme & Design System

Lady Academy has a custom **Quiet Library** theme: warm cream, espresso brown, taupe, muted sage, and refined feminine ornament.
* **Color Palette**: Tailored HSL earth tones:
  * **Espresso (Primary)**: Rich espresso brown (`hsl(22 15% 29%)`)
  * **Sage (Accent)**: Muted sage (`hsl(116 9% 40%)`)
  * **Paper (Background)**: Warm off-white (`hsl(36 33% 97%)`)
  * **Ink (Foreground)**: Deep espresso (`hsl(24 22% 13%)`)
* **Typography**:
  * Display headers: `Bricolage Grotesque`
  * Body prose: `Hanken Grotesk`
  * Arabic/RTL: `Noto Sans Arabic`

---

## 🧪 Testing Suite

### Backend Tests (Vitest)
Unit and integration tests are run via Vitest:
```bash
cd ecole-api
npm test                  # Run unit tests
npm run test:coverage     # Code coverage breakdown
```

### Frontend Tests (Vitest & Playwright)
* **Unit/Component Tests**:
  ```bash
  cd ecole-web
  npm test
  ```
* **End-to-End Browser Tests** (requires both api and web servers running):
  ```bash
  npx playwright install
  npm run test:e2e
  ```
