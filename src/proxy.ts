import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Locale detection, localized pathnames and redirects (`/` -> `/en` or `/es`).
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals and any file with an extension.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
