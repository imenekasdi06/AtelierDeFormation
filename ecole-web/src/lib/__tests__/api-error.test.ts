import { describe, it, expect } from 'vitest';
import { extractApiError, extractValidationErrors } from '@/lib/api-error';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

const makeApiError = (status: number, code: string, message: string): FetchBaseQueryError => ({
  status,
  data: { success: false, error: { code, message } },
});

describe('extractApiError', () => {
  it('returns unexpected error for undefined', () => {
    expect(extractApiError(undefined)).toBe('errors.unexpected');
  });

  it('maps a known error code to its i18n key, ignoring the raw backend message', () => {
    const err = makeApiError(404, 'COURSE_NOT_FOUND', 'Course not found.');
    expect(extractApiError(err)).toBe('errors.courseNotFound');
  });

  it('falls back to a status-based key for an unmapped code', () => {
    const err = makeApiError(404, 'SOME_NEW_CODE', 'Something.');
    expect(extractApiError(err)).toBe('errors.notFound');
  });

  it('returns unauthorized key for 401 with no message', () => {
    const err: FetchBaseQueryError = { status: 401, data: undefined };
    expect(extractApiError(err)).toBe('errors.unauthorized');
  });

  it('returns serverError key for 500', () => {
    const err: FetchBaseQueryError = { status: 500, data: undefined };
    expect(extractApiError(err)).toBe('errors.serverError');
  });
});

describe('extractValidationErrors', () => {
  it('returns empty object for non-validation errors', () => {
    const err = makeApiError(404, 'COURSE_NOT_FOUND', 'Not found.');
    expect(extractValidationErrors(err)).toEqual({});
  });

  it('extracts field details from VALIDATION_ERROR', () => {
    const err: FetchBaseQueryError = {
      status: 400,
      data: {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed.',
          details: { email: 'Invalid email', name: 'Required' },
        },
      },
    };
    expect(extractValidationErrors(err)).toEqual({ email: 'Invalid email', name: 'Required' });
  });
});
