/**
 * Centralized error code registry.
 * Every AppError must use a code from this registry.
 * HTTP status codes are co-located with error codes for consistency.
 */

export const ERROR_CODES = {
  // ─── Generic ─────────────────────────────────────────────────────────────
  INTERNAL_SERVER_ERROR: { code: 'INTERNAL_SERVER_ERROR', status: 500 },
  NOT_FOUND: { code: 'NOT_FOUND', status: 404 },
  VALIDATION_ERROR: { code: 'VALIDATION_ERROR', status: 400 },
  CONFLICT: { code: 'CONFLICT', status: 409 },
  FORBIDDEN: { code: 'FORBIDDEN', status: 403 },
  UNAUTHORIZED: { code: 'UNAUTHORIZED', status: 401 },
  TOO_MANY_REQUESTS: { code: 'TOO_MANY_REQUESTS', status: 429 },

  // ─── Authentication ───────────────────────────────────────────────────────
  INVALID_CREDENTIALS: { code: 'INVALID_CREDENTIALS', status: 401 },
  TOKEN_EXPIRED: { code: 'TOKEN_EXPIRED', status: 401 },
  TOKEN_INVALID: { code: 'TOKEN_INVALID', status: 401 },
  REFRESH_TOKEN_INVALID: { code: 'REFRESH_TOKEN_INVALID', status: 401 },
  REFRESH_TOKEN_EXPIRED: { code: 'REFRESH_TOKEN_EXPIRED', status: 401 },
  ACCOUNT_DISABLED: { code: 'ACCOUNT_DISABLED', status: 403 },

  // ─── Users ────────────────────────────────────────────────────────────────
  USER_NOT_FOUND: { code: 'USER_NOT_FOUND', status: 404 },
  EMAIL_ALREADY_TAKEN: { code: 'EMAIL_ALREADY_TAKEN', status: 409 },

  // ─── Trainers ────────────────────────────────────────────────────────────
  TRAINER_NOT_FOUND: { code: 'TRAINER_NOT_FOUND', status: 404 },
  TRAINER_INACTIVE: { code: 'TRAINER_INACTIVE', status: 422 },

  // ─── Categories ──────────────────────────────────────────────────────────
  CATEGORY_NOT_FOUND: { code: 'CATEGORY_NOT_FOUND', status: 404 },
  CATEGORY_SLUG_TAKEN: { code: 'CATEGORY_SLUG_TAKEN', status: 409 },
  CATEGORY_HAS_COURSES: { code: 'CATEGORY_HAS_COURSES', status: 409 },

  // ─── Courses ─────────────────────────────────────────────────────────────
  COURSE_NOT_FOUND: { code: 'COURSE_NOT_FOUND', status: 404 },
  COURSE_SLUG_TAKEN: { code: 'COURSE_SLUG_TAKEN', status: 409 },
  COURSE_NOT_PUBLISHED: { code: 'COURSE_NOT_PUBLISHED', status: 422 },
  COURSE_MISSING_TRANSLATION: { code: 'COURSE_MISSING_TRANSLATION', status: 422 },
  COURSE_HAS_ACTIVE_SESSIONS: { code: 'COURSE_HAS_ACTIVE_SESSIONS', status: 409 },

  // ─── Sessions ────────────────────────────────────────────────────────────
  SESSION_NOT_FOUND: { code: 'SESSION_NOT_FOUND', status: 404 },
  SESSION_FULL: { code: 'SESSION_FULL', status: 422 },
  INVALID_SESSION_DATES: { code: 'INVALID_SESSION_DATES', status: 400 },

  // ─── Groups ──────────────────────────────────────────────────────────────
  GROUP_NOT_FOUND: { code: 'GROUP_NOT_FOUND', status: 404 },
  GROUP_FULL: { code: 'GROUP_FULL', status: 422 },

  // ─── Applications ────────────────────────────────────────────────────────
  APPLICATION_NOT_FOUND: { code: 'APPLICATION_NOT_FOUND', status: 404 },
  APPLICATION_ALREADY_EXISTS: { code: 'APPLICATION_ALREADY_EXISTS', status: 409 },
  APPLICATION_DEADLINE_PASSED: { code: 'APPLICATION_DEADLINE_PASSED', status: 422 },
  INVALID_STATUS_TRANSITION: { code: 'INVALID_STATUS_TRANSITION', status: 422 },
  APPLICATION_NOT_ACCEPTED: { code: 'APPLICATION_NOT_ACCEPTED', status: 422 },

  // ─── Contact ─────────────────────────────────────────────────────────────
  CONTACT_NOT_FOUND: { code: 'CONTACT_NOT_FOUND', status: 404 },

  // ─── File Uploads ────────────────────────────────────────────────────────
  NO_FILE_UPLOADED: { code: 'NO_FILE_UPLOADED', status: 400 },
  INVALID_FILE_TYPE: { code: 'INVALID_FILE_TYPE', status: 422 },
  FILE_TOO_LARGE: { code: 'FILE_TOO_LARGE', status: 422 },
  IMAGE_DIMENSIONS_TOO_LARGE: { code: 'IMAGE_DIMENSIONS_TOO_LARGE', status: 422 },
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
