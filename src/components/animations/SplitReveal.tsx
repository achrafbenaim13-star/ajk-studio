'use client';

import { useRef, type ElementType, type ReactNode } from 'react';
import { EnterLines } from '@/components/animations/Enter';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '@/lib/gsap';

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Seconds before the lines start rising. */
  delay?: number;
  /** "load": on screen when the page opens, one line per child element, animated in CSS.
      "scroll": split into real lines by GSAP when the text enters the viewport. */
  play?: 'load' | 'scroll';
  /** Waits for the first-visit intro to lift before playing (load only). */
  afterIntro?: boolean;
  stagger?: number;
};

/** Masked line reveal. Only use it on text without links or buttons inside. */
export function SplitReveal({ play = 'scroll', stagger = 0.085, ...props }: Props) {
  if (play === 'load') return <EnterLines {...props} stagger={stagger} />;
  return <ScrollSplit {...props} stagger={stagger} />;
}

/**
 * The text is split into lines (re-split on resize and when fonts load) and each line
 * rises from behind its own mask. Screen readers get the plain text.
 */
function ScrollSplit({ as: Tag = 'div', children, className, id, delay = 0, stagger }: Omit<Props, 'play' | 'afterIntro'>) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      el.setAttribute('data-reveal-ready', '');
      if (prefersReducedMotion()) {
        gsap.set(el, { opacity: 1 });
        return;
      }
      const split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        aria: 'auto',
        onSplit(self) {
          gsap.set(el, { opacity: 1 });
          return gsap.from(self.lines, {
            // A line's height plus 0.45em: clear of its mask's padding, accents included.
            yPercent: 100,
            y: (_: number, line: HTMLElement) => parseFloat(getComputedStyle(line).fontSize) * 0.45,
            duration: 1.25,
            ease: 'expo.out',
            stagger,
            delay,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        },
      });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-reveal="">
      {children}
    </Tag>
  );
}
