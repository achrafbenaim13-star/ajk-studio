'use client';

import { useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { pad } from '@/lib/utils';

/**
 * The six steps light up one after another as they reach the middle of the screen,
 * while a lime line traces the progress. No pinning: the list simply scrolls.
 */
export function ProcessSteps({ steps }: { steps: { key: string; title: string; text: string }[] }) {
  const list = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const el = list.current;
      if (!el) return;
      const items = gsap.utils.toArray<HTMLElement>('[data-step]', el);
      if (prefersReducedMotion()) {
        items.forEach((item) => item.classList.add('is-on'));
        return;
      }
      el.dataset.animated = 'true';
      gsap.fromTo(
        '[data-progress]',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 62%', end: 'bottom 62%', scrub: true } },
      );
      items.forEach((item) =>
        ScrollTrigger.create({
          trigger: item,
          start: 'top 62%',
          onEnter: () => item.classList.add('is-on'),
          onLeaveBack: () => item.classList.remove('is-on'),
        }),
      );
    },
    { scope: list },
  );

  return (
    <ol ref={list} className="process relative">
      <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-px bg-line" />
      <span aria-hidden="true" data-progress className="absolute bottom-0 left-0 top-0 w-px origin-top bg-lime" />
      {steps.map((step, i) => (
        <li key={step.key} data-step className="process__step">
          <span className="process__index display">{pad(i + 1)}</span>
          <div>
            <h3 className="process__title display">{step.title}</h3>
            <p className="process__text mt-4 max-w-lg leading-relaxed text-mute">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
