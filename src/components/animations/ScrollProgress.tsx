'use client';

import { useRef } from 'react';
import { usePathname } from '@/i18n/navigation';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

/** Thin lime bar at the top of the viewport showing how far the page has been read. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      const el = bar.current;
      if (!el) return;
      const setScale = gsap.quickSetter(el, 'scaleX');
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => setScale(self.progress),
        onRefresh: (self) => setScale(self.progress),
      });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return <div ref={bar} className="scroll-progress" aria-hidden="true" />;
}
