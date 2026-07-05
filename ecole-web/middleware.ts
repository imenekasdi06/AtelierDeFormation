import createMiddleware from 'next-intl/middleware';
import { routing } from './src/i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Match all pathnames except for
  // - ... files with extensions (e.g. favicon.ico)
  // - ... API routes
  // - ... _next static files
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
