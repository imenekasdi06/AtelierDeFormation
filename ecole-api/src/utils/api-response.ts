import type { PaginatedResult } from '../types/index.js';

/**
 * Standard API response envelope.
 * All endpoints return responses wrapped in this shape.
 *
 * Success:    { success: true, data: T }
 * Paginated:  { success: true, data: { items: T[], total, page, limit, totalPages } }
 * Error:      { success: false, error: { code, message, details? } }
 */
export class ApiResponse {
  /**
   * Wrap a single resource or operation result.
   */
  static success<T>(data: T): { success: true; data: T } {
    return { success: true, data };
  }

  /**
   * Wrap a paginated collection result.
   */
  static paginated<T>(result: PaginatedResult<T>): {
    success: true;
    data: PaginatedResult<T>;
  } {
    return { success: true, data: result };
  }

  /**
   * Wrap a successful creation result (use with HTTP 201).
   */
  static created<T>(data: T): { success: true; data: T } {
    return { success: true, data };
  }
}
