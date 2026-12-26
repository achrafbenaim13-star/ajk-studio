'use client';

import { ArrowUp } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useEffect, useRef } from 'react';
import { useLenis } from '@/components/animations/SmoothScroll';

const formatOptions = (timeZone: string): Intl.DateTimeFormatOptions => ({ hour: '2-digit', minute: '2-digit', timeZone, timeZoneName: 'short' });

/**
 * Current time in Spain, refreshed every 20 s. The inline script writes it while the page
 * is parsed, so the first paint already shows it and hydration has nothing to change (a
 * page rendered by client-side navigation fills it in from the effect). React leaves the
 * text alone: it is written directly to the span.
 */
export function LocalTime({ timeZone }: { timeZone: string }) {
  const locale = useLocale() === 'es' ? 'es-ES' : 'en-GB';
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const format = new Intl.DateTimeFormat(locale, formatOptions(timeZone));
    const tick = () => {
      const text = format.format(new Date());
      if (el.textContent !== text) el.textContent = text;
    };
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, [locale, timeZone]);

  const fill = `(function(s){try{s.textContent=new Intl.DateTimeFormat(${JSON.stringify(locale)},${JSON.stringify(formatOptions(timeZone))}).format(new Date())}catch(e){}})(document.currentScript.previousElementSibling)`;
  return (
    <>
      <span ref={ref} className="tabular-nums" suppressHydrationWarning>
        ——:——
      </span>
      <script dangerouslySetInnerHTML={{ __html: fill }} />
    </>
  );
}

export function BackToTop({ label }: { label: string }) {
  const lenis = useLenis();
  return (
    <button
      type="button"
      onClick={() => {
        if (lenis) lenis.scrollTo(0, { duration: 1.6 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      className="group/top inline-flex items-center gap-2 text-paper"
    >
      <span className="link-underline">{label}</span>
      <ArrowUp aria-hidden="true" className="size-3.5 transition-transform duration-500 ease-expo group-hover/top:-translate-y-0.5" strokeWidth={1.75} />
    </button>
  );
}
