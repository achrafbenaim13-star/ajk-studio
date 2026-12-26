import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';
import { routing } from './routing';

export default getRequestConfig(async ({ locale }) => {
  // An explicit locale (e.g. getTranslations({ locale }) in a route handler) wins;
  // otherwise read the [locale] root param of the current route.
  let requested: string | undefined = locale;
  if (!requested) {
    try {
      requested = await rootLocale();
    } catch {
      requested = undefined;
    }
  }
  const resolved = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale: resolved,
    messages: (await import(`../messages/${resolved}.json`)).default,
    timeZone: 'Europe/Madrid',
  };
});
