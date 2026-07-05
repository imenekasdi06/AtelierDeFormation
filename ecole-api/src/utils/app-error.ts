import { ERROR_CODES, type ErrorCode } from '../config/error-codes.js';

/**
 * Application error — the only error class that should be thrown in services.
 * All AppError instances are caught by the global error handler and serialized
 * into the standard API error envelope.
 *
 * Never throw generic Error from services — always use AppError with a registered code.
 */
export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, string>;

  constructor(
    errorKey: ErrorCode,
    message?: string,
    details?: Record<string, string>,
  ) {
    const entry = ERROR_CODES[errorKey];
    super(message ?? entry.code);
    this.name = 'AppError';
    this.code = entry.code;
    this.statusCode = entry.status;
    this.details = details;

    // Maintain proper prototype chain in transpiled JS
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Type guard to check if an unknown value is an AppError.
 */
export function isAppError(err: unknown): err is AppError {
  return err instanceof AppError;
}
