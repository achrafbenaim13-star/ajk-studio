'use client';

import { useRef, type ElementType } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '@/lib/gsap';

/** Paragraph whose words light up one after another as it scrolls through the viewport. */
export function ScrubWords({ children, className, as: Tag = 'p' }: { children: string; className?: string; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const split = SplitText.create(el, {
        type: 'words',
        aria: 'auto',
        autoSplit: true,
        onSplit(self) {
          return gsap.fromTo(
            self.words,
            { opacity: 0.16 },
            { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true } },
          );
        },
      });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
