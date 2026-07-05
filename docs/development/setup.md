# Development Setup Guide

## Overview

Two separate projects. Set up each independently.

```
ecole-web/   ← Next.js 16.2.10 frontend  (runs on :3000)
ecole-api/   ← Fastify 5.10.0 backend    (runs on :3001)
```

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | 20+ LTS | https://nodejs.org |
| npm | 10+ | Included with Node.js |
| MySQL | 8.0+ | https://dev.mysql.com or use Docker for local dev only |
| Git | Latest | https://git-scm.com |

---

## 1. Backend Setup (`ecole-api/`)

```bash
git clone <ecole-api-repo-url> ecole-api
cd ecole-api
npm install
```

### Environment Variables

```bash
cp .env.example .env
```

Edit `ecole-api/.env`:
```env
DATABASE_URL="mysql://root:password@localhost:3306/ecole_dev"
JWT_SECRET="dev-secret-change-in-production-min-32-chars"
JWT_REFRESH_SECRET="dev-refresh-secret-change-in-production"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
LOG_LEVEL="debug"
ALLOWED_ORIGINS="http://localhost:3000"
SMTP_HOST="localhost"
SMTP_PORT=1025
SMTP_USER=""
SMTP_PASSWORD=""
SMTP_FROM="noreply@ecole.dz"
```

### Database Setup

```bash
# Create DB (MySQL must be running)
mysql -u root -p -e "CREATE DATABASE ecole_dev; CREATE DATABASE ecole_test;"

# Run migrations
npx prisma migrate dev

# Seed sample data
npx prisma db seed

# Generate Prisma client (after any schema change)
npx prisma generate
```

### Start API

```bash
npm run dev    # Starts on http://localhost:3001
```

### Verify

- Health: `GET http://localhost:3001/health`
- Swagger: `http://localhost:3001/documentation`

---

## 2. Frontend Setup (`ecole-web/`)

```bash
git clone <ecole-web-repo-url> ecole-web
cd ecole-web
npm install
```

### Environment Variables

```bash
cp .env.example .env.local
```

Edit `ecole-web/.env.local`:
```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api/v1"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### Start Frontend

```bash
npm run dev    # Starts on http://localhost:3000
```

---

## 3. Start Both (Two Terminals)

```bash
# Terminal 1
cd ecole-api && npm run dev

# Terminal 2
cd ecole-web && npm run dev
```

---

## Running Tests

### Backend

```bash
cd ecole-api

# Unit tests
npm test

# With coverage
npm run test:coverage

# Integration tests only (requires test DB)
npm run test:integration
```

### Frontend

```bash
cd ecole-web

# Unit + component tests
npm test

# E2E (requires both servers running)
npm run test:e2e
```

---

## VS Code Setup

Recommended extensions (`.vscode/extensions.json`):
- `prisma.prisma`
- `dbaeumer.vscode-eslint`
- `esbenp.prettier-vscode`
- `bradlc.vscode-tailwindcss`
- `vitest.explorer`
- `ms-playwright.playwright`

Format on save (`.vscode/settings.json`):
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

---

## Useful Commands

```bash
# Backend
npx prisma studio           # Visual DB browser
npx prisma generate         # Re-generate client after schema change
npx prisma migrate dev --name <description>   # New migration
npx prisma migrate status   # Check migration state

# Frontend
npm run build               # Production build
ANALYZE=true npm run build  # Bundle analysis
npm run lint                # ESLint check
npm run typecheck           # TypeScript check

# Both projects
npm run typecheck           # tsc --noEmit
npm run lint:fix            # Auto-fix lint issues
```

---

## Common Issues

### MySQL Connection Refused
```bash
# Check MySQL is running
# macOS: mysql.server start
# Linux: sudo systemctl start mysql
# Windows: net start MySQL80
```

### Prisma Client Out of Date
```bash
cd ecole-api && npx prisma generate
```

### Port Already in Use
```bash
# Kill port 3001
npx kill-port 3001
# Kill port 3000
npx kill-port 3000
```

### CORS Error in Browser
Make sure `ALLOWED_ORIGINS` in `ecole-api/.env` includes `http://localhost:3000`.

