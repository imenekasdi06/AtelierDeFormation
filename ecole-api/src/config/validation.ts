/**
 * Validation boundary constants.
 * Used in Zod schemas to enforce consistent limits across the backend.
 * A local copy of these constants must also exist in ecole-web for frontend validation.
 */
export const VALIDATION = {
  SLUG: { MIN: 3, MAX: 100 },
  TITLE: { MIN: 2, MAX: 200 },
  DESCRIPTION: { MIN: 10, MAX: 5000 },
  BIO: { MAX: 2000 },
  OBJECTIVES: { MAX: 3000 },
  PREREQUISITES: { MAX: 3000 },
  EMAIL: { MAX: 254 },
  NAME: { MIN: 2, MAX: 100 },
  PHONE: { MIN: 7, MAX: 20 },
  MESSAGE: { MIN: 10, MAX: 2000 },
  SUBJECT: { MIN: 3, MAX: 200 },
  REVIEW_NOTE: { MAX: 1000 },
  LOCATION: { MAX: 300 },
  PASSWORD: { MIN: 8, MAX: 128 },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
  CAPACITY: { MIN: 1, MAX: 10000 },
  DURATION_HOURS: { MIN: 1, MAX: 10000 },
  SORT_ORDER: { MIN: 0, MAX: 9999 },
} as const;

/** File upload constraints for trainer photos — see .github/constraints.md */
export const UPLOAD = {
  TRAINER_PHOTO: {
    ALLOWED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
    MAX_SIZE_BYTES: 2 * 1024 * 1024,
    MAX_DIMENSION_PX: 2000,
  },
} as const;

export const SUPPORTED_LOCALES = ['fr', 'ar', 'kab', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: SupportedLocale = 'fr';

/** Valid sort orders for list queries */
export const SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];
