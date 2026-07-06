/**
 * Validation boundary constants — local copy for ecole-web.
 * These match the constants in ecole-api/src/config/validation.ts.
 * They cannot be shared (separate deployments) but must stay in sync.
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
