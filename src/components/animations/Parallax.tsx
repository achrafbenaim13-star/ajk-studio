'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/**
 * Frame with an inner layer that drifts vertically while the frame crosses the
 * viewport. The inner layer is taller than the frame, so no edge ever shows.
 */
export function Parallax({ children, className, amount = 10 }: { children: ReactNode; className?: string; amount?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!frame.current || !layer.current || prefersReducedMotion()) return;
      gsap.fromTo(
        layer.current,
        { yPercent: -amount / 2 },
        {
          yPercent: amount / 2,
          ease: 'none',
          scrollTrigger: { trigger: frame.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={cn('relative overflow-hidden', className)}>
      <div ref={layer} className="absolute inset-x-0 will-change-transform" style={{ top: `-${amount / 2 + 1}%`, bottom: `-${amount / 2 + 1}%` }}>
        {children}
      </div>
    </div>
  );
}
