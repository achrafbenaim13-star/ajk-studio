'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TransitionLink } from '@/components/animations/PageTransition';
import { LocaleSwitcher } from '@/components/layout/LocaleSwitcher';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { isActive, NAV_ITEMS } from '@/components/layout/nav-items';
import { ButtonLink } from '@/components/ui/Button';
import { BrandLogo } from '@/components/ui/Logo';
import { usePathname } from '@/i18n/navigation';

/**
 * Fixed header: transparent over the hero, blurred ink once the page scrolls, tucked
 * away while scrolling down and back on the way up.
 */
export function Header() {
  const t = useTranslations('Nav');
  const c = useTranslations('Common');
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 320);
        last = y;
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // A new page always starts with the header visible and the menu closed.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset UI state on route change
    setHidden(false);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="site-header" data-scrolled={scrolled} data-hidden={hidden && !menuOpen}>
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
          <TransitionLink href="/" className="relative z-10 -m-2 shrink-0 p-2" aria-label={`AJK Studio — ${c('home')}`}>
            <BrandLogo />
          </TransitionLink>

          <nav aria-label={t('label')} className="hidden lg:block">
            <ul className="flex items-center gap-10 text-[0.8125rem] font-medium">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    className="link-underline py-1 text-paper/80 transition-colors duration-300 hover:text-paper aria-[current=page]:text-paper"
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                  >
                    {t(item.key)}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-5">
            <LocaleSwitcher className="hidden lg:flex" />
            <div className="hidden sm:block">
              <ButtonLink href="/contact" size="sm">
                {c('startProject')}
              </ButtonLink>
            </div>
            <button
              ref={menuButton}
              type="button"
              className="label relative z-10 -mr-2 flex h-10 items-center gap-3 px-2 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <span>{c('menu')}</span>
              <span aria-hidden="true" className="flex w-6 flex-col gap-[5px]">
                <span className="h-px w-full bg-paper" />
                <span className="h-px w-2/3 self-end bg-lime" />
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} pathname={pathname} />
    </>
  );
}
