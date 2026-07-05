# Development Setup Guide

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 20+ LTS | https://nodejs.org |
| pnpm | 8+ | `npm i -g pnpm` |
| MySQL | 8.0+ | https://dev.mysql.com or Docker |
| Git | Latest | https://git-scm.com |

## 1. Clone & Install

```bash
git clone <repo-url> ecole
cd ecole
pnpm install
```

## 2. Environment Variables

```bash
# Copy example files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### `apps/api/.env`

```env
# Database
DATABASE_URL="mysql://root:password@localhost:3306/ecole_dev"

# JWT
JWT_SECRET="change-me-to-a-64-char-random-string"
JWT_REFRESH_SECRET="change-me-to-another-64-char-random-string"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Server
PORT=3001
NODE_ENV="development"
LOG_LEVEL="debug"

# CORS
ALLOWED_ORIGINS="http://localhost:3000"

# Email (dev: use Mailtrap or local SMTP)
SMTP_HOST="localhost"
SMTP_PORT=1025
SMTP_USER=""
SMTP_PASSWORD=""
SMTP_FROM="noreply@ecole.dz"
```

### `apps/web/.env`

```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api/v1"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NODE_ENV="development"
```

## 3. Database Setup

```bash
# Ensure MySQL is running
# Create the database
mysql -u root -p -e "CREATE DATABASE ecole_dev;"

# Run migrations
cd apps/api
npx prisma migrate dev

# Seed sample data
npx prisma db seed
```

## 4. Start Development Servers

```bash
# From monorepo root — starts both apps in parallel
pnpm dev

# Or individually:
pnpm --filter @ecole/api dev      # API on :3001
pnpm --filter @ecole/web dev      # Web on :3000
```

## 5. Verify Setup

- Web: http://localhost:3000
- API: http://localhost:3001/health
- Swagger: http://localhost:3001/documentation

## 6. VS Code Setup

Recommended extensions:
- Prisma (Prisma.prisma)
- ESLint (dbaeumer.vscode-eslint)
- Prettier (esbenp.prettier-vscode)
- Tailwind CSS IntelliSense (bradlc.vscode-tailwindcss)
- TypeScript Importer (pmneo.tsimporter)

Install recommended extensions from `.vscode/extensions.json` when prompted.

Enable format-on-save in workspace settings (`.vscode/settings.json`):
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

## Useful Commands

```bash
# Run all tests
pnpm test

# Run tests for a specific app
pnpm --filter @ecole/api test

# Type check all packages
pnpm typecheck

# Lint all packages
pnpm lint

# Build all packages
pnpm build

# Prisma Studio (visual DB browser)
cd apps/api && npx prisma studio

# Generate Prisma client (after schema changes)
cd apps/api && npx prisma generate

# Analyze Next.js bundle
cd apps/web && ANALYZE=true pnpm build
```

## Common Issues

### MySQL Connection Refused
```bash
# Check MySQL is running
mysql.server status  # macOS
sudo systemctl status mysql  # Linux
```

### Prisma Client Out of Date
```bash
cd apps/api && npx prisma generate
```

### Port Already in Use
```bash
# Kill process on port 3001
npx kill-port 3001
```
