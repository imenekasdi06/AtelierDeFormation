# Deployment Guide

## Environments

| Environment | Purpose | Branch |
|---|---|---|
| Development | Local dev | any |
| Staging | QA, UAT, integration testing | `develop` |
| Production | Live platform | `main` |

---

## Prerequisites

- Docker & Docker Compose
- MySQL 8.0+ (managed or self-hosted)
- Node.js 20+ (for build)
- A domain with SSL certificate

---

## Environment Variables (Production)

All production secrets must be stored in a secrets manager (AWS Secrets Manager, HashiCorp Vault, or equivalent). Never store secrets in `.env` files in production.

### Required Variables

**API:**
```env
DATABASE_URL=mysql://user:pass@host:3306/ecole_prod
JWT_SECRET=<64-char random>
JWT_REFRESH_SECRET=<64-char random>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=3001
NODE_ENV=production
LOG_LEVEL=info
ALLOWED_ORIGINS=https://ecole.dz
SMTP_HOST=smtp.provider.com
SMTP_PORT=587
SMTP_USER=noreply@ecole.dz
SMTP_PASSWORD=<secret>
SMTP_FROM=noreply@ecole.dz
```

**Web:**
```env
NEXT_PUBLIC_API_URL=https://api.ecole.dz/api/v1
NEXT_PUBLIC_SITE_URL=https://ecole.dz
NODE_ENV=production
```

---

## Docker Build

```dockerfile
# apps/api/Dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
EXPOSE 3001
CMD ["node", "dist/server.js"]
```

---

## Database Migrations (Production)

Run migrations before deploying new code:

```bash
# Apply pending migrations (safe, non-destructive)
npx prisma migrate deploy
```

**Never** run `prisma migrate dev` or `prisma migrate reset` in production.

---

## Deployment Checklist

### Before Deploy
- [ ] All CI checks pass on `main` branch
- [ ] Migration reviewed (no destructive changes)
- [ ] `prisma migrate deploy` tested on staging
- [ ] Environment variables configured in production
- [ ] SSL certificate valid
- [ ] DNS records correct

### Deploy Steps
1. Run DB migrations: `npx prisma migrate deploy`
2. Deploy API container
3. Health check: `GET /health` returns 200
4. Deploy Web container
5. Smoke test: visit homepage in all 4 locales
6. Verify admin login works
7. Verify application form submits

### After Deploy
- [ ] Monitor error logs for 15 minutes
- [ ] Check Core Web Vitals
- [ ] Verify emails are sending (test application submission)

---

## Rollback Procedure

```bash
# Rollback to previous container image
docker service update --rollback ecole_api
docker service update --rollback ecole_web

# If migration caused issues, run rollback migration
# (requires migration rollback script — plan ahead)
```

---

## Monitoring

- **Uptime**: ping `/health` every 60 seconds
- **Errors**: alert on HTTP 5xx rate > 1% over 5 minutes
- **Performance**: P95 response time alert > 1s
- **Database**: alert on connection pool exhaustion

---

## Log Management

Production logs are written to:
- `logs/app-YYYY-MM-DD.log` — all logs (30-day retention)
- `logs/error-YYYY-MM-DD.log` — errors only (90-day retention)

Ingest logs into a log aggregation service (e.g., ELK Stack, Loki, Papertrail) for:
- Centralized search
- Alerting on error patterns
- Audit trail retention
