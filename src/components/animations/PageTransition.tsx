'use client';

import { useLocale } from 'next-intl';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { useLenis } from '@/components/animations/SmoothScroll';
import { getPathname, Link, usePathname, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { TRANSITION_KEY } from '@/lib/constants';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { layoutWordmark, REGULAR } from '@/lib/glyphs';

type Href = ComponentProps<typeof Link>['href'];
type Navigate = (href: Href, options?: { locale?: Locale }) => void;

const TransitionContext = createContext<Navigate | null>(null);


export function usePageTransition() {
  const navigate = useContext(TransitionContext);
  if (!navigate) throw new Error('usePageTransition must be used inside <PageTransition>');
  return navigate;
}

const mark = layoutWordmark(REGULAR);

/**
 * Cinematic route changes: an ink curtain with the AJK mark rises over the page, the
 * route changes underneath and the curtain lifts again. Browser back/forward and
 * reduced motion use plain navigation.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const lenis = useLenis();
  const curtain = useRef<HTMLDivElement>(null);
  const phase = useRef<'idle' | 'covering' | 'covered' | 'uncovering'>('idle');
  const tween = useRef<gsap.core.Tween | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout>>(undefined);

  const uncover = useCallback(() => {
    const el = curtain.current;
    if (!el) return;
    clearTimeout(fallback.current);
    try {
      sessionStorage.removeItem(TRANSITION_KEY);
    } catch {}
    document.documentElement.classList.remove('is-transitioning');
    requestAnimationFrame(() => ScrollTrigger.refresh());
    phase.current = 'uncovering';
    tween.current = gsap.to(el, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.85,
      ease: 'power4.inOut',
      delay: 0.08,
      onComplete: () => {
        phase.current = 'idle';
        gsap.set(el, { visibility: 'hidden' });
      },
    });
  }, []);

  // Arriving from a transition that remounted the app (e.g. a language change).
  useLayoutEffect(() => {
    let pending = false;
    try {
      pending = sessionStorage.getItem(TRANSITION_KEY) === '1';
    } catch {}
    if (pending && curtain.current) {
      gsap.set(curtain.current, { clipPath: 'inset(0% 0% 0% 0%)', visibility: 'visible' });
      phase.current = 'covered';
    }
  }, []);

  useEffect(() => {
    if (phase.current === 'covered') uncover();
  }, [pathname, locale, uncover]);

  const navigate = useCallback<Navigate>(
    (href, options) => {
      const targetLocale = options?.locale ?? (locale as Locale);
      // A route change is already under way. A click while the curtain is still lifting
      // is not lost: the curtain comes back down from where it is.
      if (phase.current === 'covering' || phase.current === 'covered') return;
      const target = getPathname({ href, locale: targetLocale } as Parameters<typeof getPathname>[0]);
      const el = curtain.current;
      if (target === window.location.pathname) {
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (!el || prefersReducedMotion()) {
        router.push(href as Parameters<typeof router.push>[0], { locale: targetLocale });
        return;
      }
      const interrupted = phase.current === 'uncovering';
      tween.current?.kill();
      phase.current = 'covering';
      gsap.set(el, { visibility: 'visible' });
      const covered = () => {
        phase.current = 'covered';
        try {
          sessionStorage.setItem(TRANSITION_KEY, '1');
        } catch {}
        // Reset scroll while hidden so the next page mounts at the top.
        if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
        else window.scrollTo(0, 0);
        router.push(href as Parameters<typeof router.push>[0], { locale: targetLocale, scroll: false });
        // Never leave the curtain down if the route doesn't change.
        fallback.current = setTimeout(uncover, 7000);
      };
      tween.current = interrupted
        ? gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4, ease: 'power3.out', onComplete: covered })
        : gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power4.inOut', onComplete: covered });
    },
    [lenis, locale, router, uncover],
  );

  const [lx, ly, lw, lh] = mark.line;

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
      <div ref={curtain} className="page-curtain" aria-hidden="true">
        <svg viewBox={`0 0 ${mark.width} 100`} className="page-curtain__mark">
          <path d={mark.paths.join('')} fill="currentColor" fillRule="evenodd" />
          <rect className="page-curtain__line" x={lx} y={ly} width={lw} height={lh} />
        </svg>
      </div>
    </TransitionContext.Provider>
  );
}

/** Drop-in replacement for the localized <Link> that plays the page transition. */
export function TransitionLink({ href, onNavigate, locale, ...props }: ComponentProps<typeof Link>) {
  const navigate = usePageTransition();
  return (
    <Link
      href={href}
      locale={locale}
      {...props}
      onNavigate={(event) => {
        onNavigate?.(event);
        event.preventDefault();
        navigate(href, { locale: locale as Locale | undefined });
      }}
    />
  );
}
