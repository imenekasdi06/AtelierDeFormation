# Security

## Overview

Security is non-negotiable. Every layer enforces it. This document defines the security baseline for the platform.

---

## Authentication

### JWT Strategy

- **Access token**: short-lived (15 min), signed with HS256 or RS256
- **Refresh token**: long-lived (7 days), stored in DB, rotated on every use
- **Storage**: HTTP-only, Secure, SameSite=Strict cookies (not localStorage)
- **Revocation**: refresh token table with `invalidatedAt` column

```typescript
// Payload structure (minimal)
interface JwtPayload {
  sub: string;    // userId
  role: UserRole;
  iat: number;
  exp: number;
}
```

### Password Security

- Hash with **Argon2id** (never MD5, SHA-1, bcrypt for new code)
- Minimum password: 8 chars, 1 uppercase, 1 digit
- Never store plaintext passwords
- Never log passwords

```typescript
import argon2 from 'argon2';

const hash = await argon2.hash(password, {
  type: argon2.argon2id,
  memoryCost: 65536,   // 64MB
  timeCost: 3,
  parallelism: 4,
});
```

---

## Authorization

### Role-Based Access Control (RBAC)

| Role | Permissions |
|---|---|
| `ADMIN` | Full access to all resources |
| `TRAINER` | Read access to assigned sessions and groups |
| Anonymous | Public routes only |

```typescript
// Always verify role in route preHandler, never in service
preHandler: [fastify.authenticate, fastify.requireRole('ADMIN')]
```

### Principle of Least Privilege

- Query only the fields needed for the operation
- Never return admin-only fields to public endpoints
- Validate that the acting user owns or has rights to the target resource

---

## Input Security

### SQL Injection

- Prisma uses parameterized queries by default — **never use raw SQL** with user input
- If `prisma.$queryRaw` is used, always use `Prisma.sql` template literal (parameterized)

```typescript
// ✅ CORRECT
const result = await prisma.$queryRaw`SELECT id FROM courses WHERE slug = ${slug}`;

// ❌ WRONG — SQL injection risk
const result = await prisma.$queryRaw(`SELECT id FROM courses WHERE slug = '${slug}'`);
```

### XSS Prevention

- Sanitize all HTML content with `sanitize-html` (backend) and `DOMPurify` (frontend)
- Use `dangerouslySetInnerHTML` only for content that has been sanitized
- Content Security Policy (CSP) headers configured via `helmet`
- Never render raw user input as HTML

### CSRF

- SameSite=Strict cookies prevent CSRF for cookie-based auth
- For token-based auth, validate `Origin` and `Referer` headers on state-changing requests

---

## HTTP Security Headers

Configured via `@fastify/helmet`:

```typescript
fastify.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});
```

---

## Rate Limiting

```typescript
fastify.register(rateLimit, {
  global: false, // Apply per-route
});

// Auth endpoints — strict
fastify.post('/auth/login', {
  config: { rateLimit: { max: 10, timeWindow: '15 minutes' } },
});

// Application form — strict
fastify.post('/applications', {
  config: { rateLimit: { max: 3, timeWindow: '1 hour' } },
});

// Public API
fastify.get('/courses', {
  config: { rateLimit: { max: 100, timeWindow: '1 minute' } },
});
```

---

## CORS

```typescript
fastify.register(cors, {
  origin: process.env.ALLOWED_ORIGINS?.split(',') ?? [],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,  // Required for cookie-based auth
  maxAge: 86400,
});
```

Never use `origin: true` or `origin: '*'` in production.

---

## Environment & Secrets

- All secrets in environment variables — never in source code
- Use `.env.example` with placeholder values (never real values)
- `.env` files are git-ignored
- Rotate secrets after any accidental exposure
- Use a secrets manager (e.g., AWS Secrets Manager, Vault) in production

Required environment variables validated at startup:
```typescript
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET', 'JWT_REFRESH_SECRET', 'SMTP_PASSWORD'];
for (const key of requiredEnvVars) {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`);
}
```

---

## File Upload Security (if applicable)

- Validate file extension AND MIME type (not just extension)
- Enforce maximum file size (e.g., 5MB for images)
- Rename uploaded files — never use original filename
- Store uploads outside web root or use a CDN/object storage
- Scan uploads with antivirus if budget permits

---

## Data Exposure Prevention

- Never return `passwordHash` in any API response
- Never return `refreshToken` values in response bodies
- Never include internal IDs (auto-increment integers) in public APIs — use CUIDs
- Redact sensitive fields in logs (see logging.md)
- Use separate DTOs for public vs. admin responses

---

## Dependency Security

- Run `npm audit` on every CI build
- Pin dependency versions in `package.json` (no `^` in production deps)
- Review changelogs before major dependency upgrades
- Remove unused dependencies

---

## Security Checklist (per feature)

- [ ] Input validation on all endpoints (Joi)
- [ ] Authentication required on protected routes
- [ ] Authorization checks (role + ownership)
- [ ] No sensitive data in responses
- [ ] No sensitive data in logs
- [ ] Rate limiting applied
- [ ] No SQL injection surface
- [ ] No XSS surface
- [ ] Secrets in environment only
- [ ] Errors don't expose internals
