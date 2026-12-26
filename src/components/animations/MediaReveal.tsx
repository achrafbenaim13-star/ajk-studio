'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/**
 * Frame that opens from an inset clip while its content settles from a slight zoom,
 * scrubbed with the scroll as the frame enters the viewport.
 */
export function MediaReveal({ children, className, inset = 8 }: { children: ReactNode; className?: string; inset?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!frame.current || !inner.current || prefersReducedMotion()) return;
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: frame.current, start: 'top 96%', end: 'top 30%', scrub: 0.6 },
      });
      timeline
        .fromTo(frame.current, { clipPath: `inset(${inset}% ${inset * 0.75}% ${inset}% ${inset * 0.75}% round 14px)` }, { clipPath: 'inset(0% 0% 0% 0% round 6px)' }, 0)
        .fromTo(inner.current, { scale: 1.2 }, { scale: 1 }, 0);
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={cn('relative overflow-hidden rounded-md bg-ink-2', className)}>
      <div ref={inner} className="absolute inset-0 will-change-transform">
        {children}
      </div>
    </div>
  );
}
