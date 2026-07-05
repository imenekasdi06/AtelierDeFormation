# API Documentation Overview

## Base URL

| Environment | URL |
|---|---|
| Development | `http://localhost:3001/api/v1` |
| Staging | `https://api-staging.ecole.dz/api/v1` |
| Production | `https://api.ecole.dz/api/v1` |

## Interactive Docs

Swagger UI is available in development and staging:
- Development: `http://localhost:3001/documentation`
- Staging: `https://api-staging.ecole.dz/documentation`

## Authentication

Most write operations and all admin endpoints require JWT authentication.

```
Authorization: Bearer <access_token>
```

Tokens are obtained via `POST /api/v1/auth/login`.

## Endpoint Index

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | No | Authenticate and receive tokens |
| POST | `/auth/refresh` | No | Refresh access token |
| POST | `/auth/logout` | Yes | Revoke refresh token |
| GET | `/auth/me` | Yes | Get current user |

### Courses
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/courses` | No | List published courses |
| GET | `/courses/:id` | No | Get course detail |
| POST | `/courses` | Admin | Create course |
| PATCH | `/courses/:id` | Admin | Update course |
| DELETE | `/courses/:id` | Admin | Soft-delete course |
| GET | `/courses/:id/sessions` | No | List sessions for course |

### Sessions
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/sessions` | No | List sessions |
| GET | `/sessions/:id` | No | Get session detail |
| POST | `/sessions` | Admin | Create session |
| PATCH | `/sessions/:id` | Admin | Update session |
| DELETE | `/sessions/:id` | Admin | Delete session |

### Groups
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/sessions/:sessionId/groups` | Yes | List groups for session |
| POST | `/sessions/:sessionId/groups` | Admin | Create group |
| PATCH | `/groups/:id` | Admin | Update group |
| DELETE | `/groups/:id` | Admin | Delete group |

### Trainers
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/trainers` | No | List published trainers |
| GET | `/trainers/:id` | No | Get trainer detail |
| POST | `/trainers` | Admin | Create trainer |
| PATCH | `/trainers/:id` | Admin | Update trainer |
| DELETE | `/trainers/:id` | Admin | Delete trainer |

### Applications
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/applications` | No | Submit application |
| GET | `/applications` | Admin | List applications |
| GET | `/applications/:id` | Admin | Get application detail |
| PATCH | `/applications/:id/status` | Admin | Update application status |

### Contact
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/contact` | No | Submit contact message |
| GET | `/contact` | Admin | List contact messages |

### Health
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | No | API health check |

## Response Format

See `.github/api-standards.md` for the full response envelope specification.

## Error Codes Reference

See `.github/error-handling.md` and `api/src/config/error-codes.ts` for the complete list.
