import type { MetadataRoute } from 'next';
import { projects } from '@/data/projects';
import { routing } from '@/i18n/routing';
import { localizedUrl, type LocalizedHref } from '@/lib/seo';

/** Every indexable page in every language, with its hreflang alternates. Legal templates are left out (noindex). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { href: LocalizedHref; priority: number }[] = [
    { href: '/', priority: 1 },
    { href: '/work', priority: 0.9 },
    ...projects.map((project) => ({ href: { pathname: '/work/[slug]', params: { slug: project.slug } } as LocalizedHref, priority: 0.8 })),
    { href: '/services', priority: 0.8 },
    { href: '/about', priority: 0.7 },
    { href: '/contact', priority: 0.7 },
  ];
  const lastModified = new Date();

  return pages.flatMap(({ href, priority }) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(href, locale),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority,
      alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, localizedUrl(href, l)])) },
    })),
  );
}
