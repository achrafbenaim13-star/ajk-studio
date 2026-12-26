'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from '@/i18n/navigation';

/** Room around the element, in px: content this close already counts as passing under it. */
const MARGIN = 12;

/**
 * Wrapper for an element fixed to the bottom-right corner. It marks itself data-hidden while
 * content tagged data-keep-clear (a form, a closing call to action, the footer) passes under
 * it; the CSS makes it step aside. An IntersectionObserver whose root is shrunk to that corner
 * does the watching, so nothing runs on scroll: it only wakes up when one of those sections
 * enters or leaves the corner. Rebuilt on resize and on every route change.
 */
export function KeepClear({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const under = new Set<Element>();
    let observer: IntersectionObserver | undefined;
    let frame = 0;

    const connect = () => {
      observer?.disconnect();
      under.clear();
      // offsetTop/offsetLeft ignore transforms: the entrance and the hidden state don't move the corner.
      const top = Math.max(0, el.offsetTop - MARGIN);
      const left = Math.max(0, el.offsetLeft - MARGIN);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) under.add(entry.target);
            else under.delete(entry.target);
          }
          el.dataset.hidden = String(under.size > 0);
        },
        { rootMargin: `-${top}px 0px 0px -${left}px` },
      );
      document.querySelectorAll('[data-keep-clear]').forEach((target) => observer?.observe(target));
    };

    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(connect);
    };

    connect();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
  }, [pathname]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
