import type { Locale } from '@/i18n/routing';

/** A value in every language of the site. */
export type Localized<T = string> = Record<Locale, T>;

export function pick<T>(value: Localized<T>, locale: Locale): T {
  return value[locale];
}
