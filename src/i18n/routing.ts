import { defineRouting } from 'next-intl/routing';

/**
 * Locales and localized URLs. Internal routes (keys) are the folder names in
 * `src/app/[locale]`; the values are what visitors see in each language.
 */
export const routing = defineRouting({
  locales: ['en', 'es'],
  defaultLocale: 'en',
  localePrefix: 'always',
  pathnames: {
    '/': '/',
    '/work': { en: '/work', es: '/proyectos' },
    '/work/[slug]': { en: '/work/[slug]', es: '/proyectos/[slug]' },
    '/services': { en: '/services', es: '/servicios' },
    '/about': { en: '/about', es: '/estudio' },
    '/contact': { en: '/contact', es: '/contacto' },
    '/legal': { en: '/legal-notice', es: '/aviso-legal' },
    '/privacy': { en: '/privacy', es: '/privacidad' },
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
