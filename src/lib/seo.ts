import type { Metadata } from 'next';
import { siteConfig } from '@/data/site';
import { getPathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';

export type LocalizedHref = Parameters<typeof getPathname>[0]['href'];

export function absoluteUrl(path = '/') {
  return `${siteConfig.url}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Absolute URL of a route in a given language, e.g. ('/work', 'es') -> https://…/es/proyectos */
export function localizedUrl(href: LocalizedHref, locale: Locale) {
  return absoluteUrl(getPathname({ href, locale }));
}

/** hreflang map for a route, including x-default (English). */
export function languageAlternates(href: LocalizedHref) {
  return Object.fromEntries([
    ...routing.locales.map((l) => [l, localizedUrl(href, l)] as const),
    ['x-default', localizedUrl(href, routing.defaultLocale)] as const,
  ]);
}

const OG_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_ES' };

type PageMetadataInput = {
  locale: Locale;
  href: LocalizedHref;
  /** Page title without the brand (the layout template adds it). Omit on the home page. */
  title?: string;
  /** Full title for the home page. */
  absoluteTitle?: string;
  description: string;
  image?: { url: string; width: number; height: number; alt: string };
  type?: 'website' | 'article';
  noIndex?: boolean;
};

/** Canonical, hreflang alternates, Open Graph and Twitter card for one page. */
export function pageMetadata({ locale, href, title, absoluteTitle, description, image, type = 'website', noIndex }: PageMetadataInput): Metadata {
  const url = localizedUrl(href, locale);
  const fullTitle = absoluteTitle ?? `${title} — ${siteConfig.name}`;
  const ogImage = image ?? { url: `/og/og-${locale}.png`, width: 1200, height: 630, alt: fullTitle };
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(href) },
    openGraph: {
      type,
      url,
      title: fullTitle,
      description,
      siteName: siteConfig.name,
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [ogImage],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [ogImage.url] },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
