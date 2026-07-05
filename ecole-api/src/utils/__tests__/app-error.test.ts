import { describe, it, expect } from 'vitest';
import { AppError, isAppError } from '../../utils/app-error.js';

describe('AppError', () => {
  it('creates error with correct code and status from registry', () => {
    const err = new AppError('COURSE_NOT_FOUND');
    expect(err.code).toBe('COURSE_NOT_FOUND');
    expect(err.statusCode).toBe(404);
    expect(err.name).toBe('AppError');
    expect(err instanceof Error).toBe(true);
    expect(err instanceof AppError).toBe(true);
  });

  it('accepts a custom message', () => {
    const err = new AppError('COURSE_NOT_FOUND', 'Custom message');
    expect(err.message).toBe('Custom message');
  });

  it('accepts field-level details', () => {
    const err = new AppError('VALIDATION_ERROR', 'Validation failed', {
      email: 'Invalid email',
    });
    expect(err.details).toEqual({ email: 'Invalid email' });
  });

  it('isAppError returns true for AppError instances', () => {
    const err = new AppError('FORBIDDEN');
    expect(isAppError(err)).toBe(true);
  });

  it('isAppError returns false for plain Error', () => {
    expect(isAppError(new Error('plain'))).toBe(false);
    expect(isAppError(null)).toBe(false);
    expect(isAppError('string')).toBe(false);
  });
});
