# Deployment Guide — Shared Hosting

## Architecture

Two completely independent applications deployed on shared hosting:

| App | Domain | Stack | Deployment |
|---|---|---|---|
| `ecole-web/` | `ecole.dz` | Next.js 16.2.10 | Node.js via Passenger |
| `ecole-api/` | `api.ecole.dz` | Fastify 5.10.0 | Node.js via Passenger |

**No Docker. No background workers. No Redis. No queues.** Shared hosting only supports persistent Node.js processes via Phusion Passenger (cPanel/Plesk).

---

## Prerequisites (Shared Hosting Panel)

1. **Node.js 20 LTS** enabled on the hosting account
2. **MySQL 8.0+** database created via hosting panel
3. **Two subdomains** configured: `ecole.dz` and `api.ecole.dz`
4. **SSL certificates** via Let's Encrypt (from hosting panel)
5. **SSH access** to upload files and run npm commands

---

## Deploying `ecole-api/`

### 1. Build & Upload

```bash
cd ecole-api
npm ci
npx prisma generate
npm run build   # TypeScript → dist/

# Upload (excluding secrets and node_modules)
rsync -avz --exclude 'node_modules' --exclude '.git' --exclude 'logs' --exclude '.env' \
  ./ user@host:~/api.ecole.dz/

ssh user@host "cd ~/api.ecole.dz && npm ci --omit=dev && npx prisma generate"
```

### 2. Environment Variables on Server

Create `~/api.ecole.dz/.env` (SSH, never committed):
```env
DATABASE_URL=mysql://dbuser:dbpass@localhost:3306/ecole_prod?connection_limit=5
JWT_SECRET=<openssl rand -base64 64>
JWT_REFRESH_SECRET=<openssl rand -base64 64>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=3001
NODE_ENV=production
LOG_LEVEL=info
ALLOWED_ORIGINS=https://ecole.dz
SMTP_HOST=mail.ecole.dz
SMTP_PORT=587
SMTP_USER=noreply@ecole.dz
SMTP_PASSWORD=<secret>
SMTP_FROM="École <noreply@ecole.dz>"
```

### 3. Database Migration

```bash
ssh user@host "cd ~/api.ecole.dz && npx prisma migrate deploy"
```

### 4. Passenger Configuration (cPanel > Setup Node.js App)

| Setting | Value |
|---|---|
| Node.js version | 20.x |
| Application mode | Production |
| Application root | `/home/user/api.ecole.dz` |
| Application URL | `api.ecole.dz` |
| Application startup file | `dist/server.js` |

---

## Deploying `ecole-web/`

```bash
cd ecole-web
# Build with production env
NEXT_PUBLIC_API_URL=https://api.ecole.dz/api/v1 NEXT_PUBLIC_SITE_URL=https://ecole.dz npm run build

rsync -avz --exclude 'node_modules' --exclude '.git' --exclude '.next/cache' \
  ./ user@host:~/ecole.dz/

ssh user@host "cd ~/ecole.dz && npm ci --omit=dev"
```

**Startup file** `~/ecole.dz/server.js`:
```javascript
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const port = parseInt(process.env.PORT, 10) || 3000;
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => handle(req, res, parse(req.url, true))).listen(port);
});
```

Passenger startup file: `server.js`

---

## Deployment Checklist

### Before Every Deploy
- [ ] Tests pass: `npm test` (both projects)
- [ ] Type check passes: `npm run typecheck`
- [ ] Local build succeeds: `npm run build`
- [ ] Migration reviewed (no destructive changes)

### After Deploy
- [ ] Health check: `GET https://api.ecole.dz/health`
- [ ] Smoke test all 4 locales
- [ ] Test application form (triggers email)
- [ ] Monitor error logs for 15 minutes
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
