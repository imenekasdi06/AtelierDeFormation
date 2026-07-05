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
 * Extracts a user-friendly error message i18n key from an RTK Query error.
 * Falls back to 'errors.unexpected' for unknown errors.
 *
 * @returns An i18n key or a direct message string
 */
export function extractApiError(
  error: FetchBaseQueryError | SerializedError | undefined,
): string {
  if (!error) return 'errors.unexpected';

  if (isFetchBaseQueryError(error)) {
    const data = error.data as ApiErrorResponse | undefined;
    if (data?.error?.message) {
      return data.error.message;
    }
    if (error.status === 401) return 'errors.unauthorized';
    if (error.status === 403) return 'errors.forbidden';
    if (error.status === 404) return 'errors.notFound';
    if (error.status === 429) return 'errors.rateLimit';
    if (error.status === 409) return 'errors.conflict';
    if (typeof error.status === 'number' && error.status >= 500) return 'errors.serverError';
  }

  if (isSerializedError(error)) {
    return error.message ?? 'errors.unexpected';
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
