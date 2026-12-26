'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { TransitionLink } from '@/components/animations/PageTransition';
import { useLenis } from '@/components/animations/SmoothScroll';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { isActive, NAV_ITEMS } from '@/components/layout/nav-items';
import { ButtonLink } from '@/components/ui/Button';
import { BrandLogo } from '@/components/ui/Logo';
import { pad } from '@/lib/utils';

/** Full-screen menu for small screens. Modal: traps focus, closes with Escape. */
export function MobileMenu({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const t = useTranslations('Nav');
  const c = useTranslations('Common');
  const f = useTranslations('Footer');
  const lenis = useLenis();
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => closeButton.current?.focus(), 50);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panel.current) return;
      const focusable = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      lenis?.start();
    };
  }, [open, onClose, lenis]);

  return (
    <div
      ref={panel}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={c('menu')}
      className="mobile-menu lg:hidden"
      data-open={open}
    >
      <div className="container-x flex h-[var(--header-h)] items-center justify-between">
        <BrandLogo />
        <button ref={closeButton} type="button" onClick={onClose} className="label -mr-2 flex h-10 items-center gap-2 px-2">
          {c('close')}
          <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </button>
      </div>

      <nav aria-label={t('label')} className="container-x flex flex-1 flex-col justify-center">
        <ul className="flex flex-col">
          {NAV_ITEMS.map((item, i) => (
            <li key={item.href} className="overflow-hidden border-b border-line">
              <TransitionLink
                href={item.href}
                className="mobile-menu__link group flex items-baseline justify-between py-4"
                style={{ '--i': i } as React.CSSProperties}
                aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                onClick={onClose}
              >
                <span className="display text-[clamp(2.4rem,11vw,4.5rem)] leading-[0.95] transition-colors duration-300 group-hover:text-lime group-aria-[current=page]:text-lime">
                  {t(item.key)}
                </span>
                <span className="label text-mute">{pad(i + 1)}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-x mobile-menu__foot flex flex-col gap-6 pb-8 pt-6">
        <ButtonLink href="/contact" variant="lime" size="lg" className="w-full" magnetic={false}>
          {c('startProject')}
        </ButtonLink>
        <div className="flex items-center justify-between gap-8">
          <LocaleSwitcher onSwitch={onClose} className="shrink-0" />
          <p className="label max-w-[15rem] text-right text-mute">{f('tagline')}</p>
        </div>
      </div>
    </div>
  );
}
