import type { ApiErrorResponse } from '@/types';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

/**
 * Type guard for FetchBaseQueryError.
 */
export function isFetchBaseQueryError(
  error: unknown,
): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

/**
 * Type guard for SerializedError.
 */
export function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === 'object' && error !== null && 'message' in error;
}

/**
 * Maps backend error codes (`ecole-api/src/config/error-codes.ts`) to keys under
 * the `common.errors` i18n namespace. The backend's `error.message` is English-only
 * developer text, never shown to users directly — the `code` is the stable,
 * locale-independent identifier we translate from.
 */
const ERROR_CODE_I18N_KEYS: Record<string, string> = {
  VALIDATION_ERROR: 'validationFailed',
  INVALID_CREDENTIALS: 'invalidCredentials',
  TOKEN_EXPIRED: 'tokenExpired',
  TOKEN_INVALID: 'tokenInvalid',
  REFRESH_TOKEN_INVALID: 'refreshTokenInvalid',
  REFRESH_TOKEN_EXPIRED: 'refreshTokenExpired',
  ACCOUNT_DISABLED: 'accountDisabled',
  USER_NOT_FOUND: 'userNotFound',
  EMAIL_ALREADY_TAKEN: 'emailAlreadyTaken',
  TRAINER_NOT_FOUND: 'trainerNotFound',
  TRAINER_INACTIVE: 'trainerInactive',
  CATEGORY_NOT_FOUND: 'categoryNotFound',
  CATEGORY_SLUG_TAKEN: 'categorySlugTaken',
  CATEGORY_HAS_COURSES: 'categoryHasCourses',
  COURSE_NOT_FOUND: 'courseNotFound',
  COURSE_SLUG_TAKEN: 'courseSlugTaken',
  COURSE_NOT_PUBLISHED: 'courseNotPublished',
  COURSE_MISSING_TRANSLATION: 'courseMissingTranslation',
  COURSE_HAS_ACTIVE_SESSIONS: 'courseHasActiveSessions',
  SESSION_NOT_FOUND: 'sessionNotFound',
  SESSION_FULL: 'sessionFull',
  INVALID_SESSION_DATES: 'invalidSessionDates',
  GROUP_NOT_FOUND: 'groupNotFound',
  GROUP_FULL: 'groupFull',
  APPLICATION_NOT_FOUND: 'applicationNotFound',
  APPLICATION_ALREADY_EXISTS: 'applicationAlreadyExists',
  APPLICATION_DEADLINE_PASSED: 'applicationDeadlinePassed',
  INVALID_STATUS_TRANSITION: 'invalidStatusTransition',
  APPLICATION_NOT_ACCEPTED: 'applicationNotAccepted',
  CONTACT_NOT_FOUND: 'contactNotFound',
  NO_FILE_UPLOADED: 'noFileUploaded',
  INVALID_FILE_TYPE: 'invalidFileType',
  FILE_TOO_LARGE: 'fileTooLarge',
  IMAGE_DIMENSIONS_TOO_LARGE: 'imageDimensionsTooLarge',
};

/**
 * Extracts a user-friendly, localizable error key from an RTK Query error.
 * Always returns a key under the `common.errors` namespace — never the raw
 * (English-only) backend message — so callers can translate it with
 * `useTranslations('common')` before displaying it.
 *
 * Falls back to 'errors.unexpected' for unknown errors.
 */
export function extractApiError(
  error: FetchBaseQueryError | SerializedError | undefined,
): string {
  if (!error) return 'errors.unexpected';

  if (isFetchBaseQueryError(error)) {
    const data = error.data as ApiErrorResponse | undefined;
    const code = data?.error?.code;
    if (code && code in ERROR_CODE_I18N_KEYS) {
      return `errors.${ERROR_CODE_I18N_KEYS[code]}`;
    }
    if (error.status === 401) return 'errors.unauthorized';
    if (error.status === 403) return 'errors.forbidden';
    if (error.status === 404) return 'errors.notFound';
    if (error.status === 429) return 'errors.rateLimit';
    if (error.status === 409) return 'errors.conflict';
    if (typeof error.status === 'number' && error.status >= 500) return 'errors.serverError';
  }

  return 'errors.unexpected';
}

/**
 * Extracts field-level validation errors from an RTK Query error.
 * Returns an empty object if no field errors are present.
 */
export function extractValidationErrors(
  error: FetchBaseQueryError | SerializedError | undefined,
): Record<string, string> {
  if (!error || !isFetchBaseQueryError(error)) return {};

  const data = error.data as ApiErrorResponse | undefined;
  if (data?.error?.code === 'VALIDATION_ERROR' && data.error.details) {
    return data.error.details;
  }

  return {};
}
