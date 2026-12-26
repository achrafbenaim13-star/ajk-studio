'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { usePageTransition } from '@/components/animations/PageTransition';
import { getPathname, usePathname } from '@/i18n/navigation';
import { routing, type AppPathname, type Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils';

/** Current route in the other language (falls back to the home page). */
function useLocalizedHref() {
  const pathname = usePathname();
  const params = useParams();
  const routeParams = Object.fromEntries(Object.entries(params).filter(([key]) => key !== 'locale'));
  // A 404 under a dynamic route (e.g. /work/unknown) matches the template without its params.
  const required = [...pathname.matchAll(/\[(?:\.\.\.)?(\w+)\]/g)].map((match) => match[1]);
  const known = pathname in routing.pathnames && required.every((key) => key in routeParams);
  return (known ? { pathname: pathname as AppPathname, params: routeParams } : { pathname: '/' as const }) as Parameters<typeof getPathname>[0]['href'];
}

export function LocaleSwitcher({ className, onSwitch }: { className?: string; onSwitch?: () => void }) {
  const locale = useLocale();
  const t = useTranslations('Common');
  const navigate = usePageTransition();
  const href = useLocalizedHref();

  return (
    <div className={cn('label flex items-center gap-2', className)} role="group" aria-label={t('language')}>
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="h-3 w-px bg-line-strong" />}
          {l === locale ? (
            <span aria-current="true" className="text-paper">
              {l.toUpperCase()}
            </span>
          ) : (
            <a
              href={getPathname({ href, locale: l })}
              hrefLang={l}
              lang={l}
              aria-label={t('switchLanguage')}
              className="text-mute transition-colors duration-300 hover:text-lime"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onSwitch?.();
                navigate(href as never, { locale: l as Locale });
              }}
            >
              {l.toUpperCase()}
            </a>
          )}
        </span>
      ))}
    </div>
  );
}
