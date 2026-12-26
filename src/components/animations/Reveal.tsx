'use client';

import { useRef, type ElementType, type ReactNode } from 'react';
import { EnterReveal } from '@/components/animations/Enter';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  /** Distance travelled, in px. */
  y?: number;
  /** Animate these descendants one after another instead of the whole block. With
      play="load" only direct children are supported (":scope > *"). */
  items?: string;
  stagger?: number;
  /** "load": on screen when the page opens, animated in CSS. "scroll": GSAP, when it enters the viewport. */
  play?: 'load' | 'scroll';
  /** Waits for the first-visit intro to lift before playing (load only). */
  afterIntro?: boolean;
  start?: string;
};

/** Fade-and-rise entrance, once. */
export function Reveal({ play = 'scroll', items, ...props }: Props) {
  if (play === 'load') return <EnterReveal {...props} items={Boolean(items)} />;
  return <ScrollReveal {...props} items={items} />;
}

function ScrollReveal({ as: Tag = 'div', children, className, id, delay = 0, y = 36, items, stagger = 0.08, start = 'top 90%' }: Omit<Props, 'play' | 'afterIntro'>) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      el.setAttribute('data-reveal-ready', '');
      gsap.set(el, { opacity: 1 });
      if (prefersReducedMotion()) return;
      const targets = items ? el.querySelectorAll(items) : el;
      gsap.from(targets, {
        y,
        opacity: 0,
        duration: 1.15,
        ease: 'expo.out',
        stagger,
        delay,
        scrollTrigger: { trigger: el, start, once: true },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-reveal="">
      {children}
    </Tag>
  );
}
