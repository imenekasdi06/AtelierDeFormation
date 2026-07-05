# Logging

## Technology

- **Pino** — Fastify's built-in logger (zero overhead, JSON-structured)
- **pino-pretty** — dev-only pretty printing
- **pino-rotating-file-stream** — for file log rotation in production on shared hosting
- No Winston, no separate logger setup required

---

## Logger Setup

Fastify's built-in Pino is configured at app creation:

```typescript
// src/app.ts
import Fastify from 'fastify';
import { multistream } from 'pino-multi-stream';
import { createStream } from 'rotating-file-stream';

const isProd = process.env.NODE_ENV === 'production';

const streams = [
  // Console: pretty in dev, JSON in prod
  { stream: isProd ? process.stdout : require('pino-pretty')({ colorize: true }) },

  // File: all logs (production only)
  ...(isProd ? [{
    stream: createStream('app-%DATE%.log', {
      folder: './logs',
      interval: '1d',
      maxFiles: 30,
      compress: 'gzip',
    }),
  }] : []),

  // File: errors only (production only)
  ...(isProd ? [{
    level: 'error' as const,
    stream: createStream('error-%DATE%.log', {
      folder: './logs',
      interval: '1d',
      maxFiles: 90,
      compress: 'gzip',
    }),
  }] : []),
];

export const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? (isProd ? 'info' : 'debug'),
    stream: multistream(streams),
  },
  genReqId: () => crypto.randomUUID(),
});
```

---

## Log Levels

| Level | When to Use |
|---|---|
| `error` | Unhandled exceptions, critical failures, DB connection loss |
| `warn` | Known but unexpected states: 404s, auth failures, rate limits |
| `info` | Business events: resource created/updated/deleted, email sent |
| `http` | HTTP request/response cycle (via Fastify request logger) |
| `debug` | Detailed diagnostic info (dev only) |

---

## Request Correlation

Every request gets a unique `requestId` (UUID v4). Attach it to all log entries within that request:

```typescript
// plugins/request-logger.plugin.ts
fastify.addHook('onRequest', async (request) => {
  request.log = logger.child({ requestId: request.id });
});
```

Usage:
```typescript
// In controller / service
request.log.info('Course created', { courseId: course.id });
```

---

## Logging Patterns

### Business Events (info)
```typescript
// Use request.log for request-scoped logging (includes requestId automatically)
request.log.info({ applicationId, previousStatus: 'PENDING', newStatus: 'ACCEPTED', adminId: request.user.id }, 'Application status updated');
```

### Warnings (warn)
```typescript
request.log.warn({ email: maskedEmail(email), ipAddress: request.ip, attemptCount }, 'Login attempt with invalid credentials');
```

### Errors (error)
```typescript
request.log.error({ applicationId, err }, 'Failed to send application email');
// Pino serializes Error objects automatically via 'err' key
```

### Database Operations (debug)
```typescript
request.log.debug({ model: 'Course', op: 'findMany', durationMs: elapsed, rowCount: results.length }, 'DB query executed');
```

---

## Privacy Rules

- **Never log passwords, tokens, or secrets** in any form
- **Never log full PII** — mask or omit: `user@example.com` → `u***@example.com`
- **Never log request bodies** containing sensitive fields (passwords, payment info)
- Log user IDs, not names/emails, for audit trail
- Log IP addresses only for security events (rate limiting, auth failures)

```typescript
// utils/mask-pii.ts
export function maskedEmail(email: string): string {
  const [user, domain] = email.split('@');
  return `${user[0]}***@${domain}`;
}
```

---

## HTTP Request Logging

Fastify logs every request automatically. To add response logging:

```typescript
fastify.addHook('onResponse', (request, reply, done) => {
  request.log.info({
    method: request.method,
    url: request.url,
    statusCode: reply.statusCode,
    durationMs: Math.round(reply.elapsedTime),
    ip: request.ip,
  }, 'HTTP request completed');
  done();
});
```

---

## Log File Structure

```
logs/
├── app-2024-01-15.log      ← All logs (info+)
├── app-2024-01-16.log
├── error-2024-01-15.log    ← Errors only
└── error-2024-01-16.log
```

---

## Audit Logging

For sensitive admin actions (delete, status change, bulk operations):

```typescript
request.log.info({
  audit: true,
  action: 'DELETE_COURSE',
  resourceType: 'Course',
  resourceId: courseId,
  performedBy: request.user.id,
}, 'AUDIT: Resource deleted');
```

---

## Rules

- ❌ Never use `console.log`, `console.error`, or `console.warn` in production code
- ❌ Never log secrets, tokens, or raw passwords
- ❌ Never log full PII — mask or omit
- ✅ Always include `requestId` in log entries
- ✅ Always include relevant entity IDs (courseId, applicationId, userId)
- ✅ Always log errors with `error.message` and `error.stack`
- ✅ Use `logger.child({ requestId })` to create request-scoped loggers
