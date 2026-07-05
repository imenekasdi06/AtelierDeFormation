import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['fr', 'ar', 'kab', 'en'],
  defaultLocale: 'fr',
  localePrefix: 'always',
});
