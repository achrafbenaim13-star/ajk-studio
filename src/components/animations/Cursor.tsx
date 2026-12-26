'use client';

import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

const INTERACTIVE = 'a, button, [role="button"], summary, label, [data-cursor]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]';

/**
 * Custom cursor for mouse and trackpad users: a precise dot plus a ring that trails
 * behind. Interactive elements grow the ring; elements with data-cursor="view" turn it
 * into a lime disc with a label (data-cursor-label), and data-cursor="dot" hides it, for
 * controls whose own hover says enough. Touch devices keep their default.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches || !root.current || !ring.current || !dot.current) return;
    const html = document.documentElement;
    html.classList.add('has-cursor');
    const reduce = prefersReducedMotion();
    const lag = reduce ? 0.01 : 0.45;

    const dotX = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' });
    const dotY = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' });
    const ringX = gsap.quickTo(ring.current, 'x', { duration: lag, ease: 'power3' });
    const ringY = gsap.quickTo(ring.current, 'y', { duration: lag, ease: 'power3' });

    let visible = false;
    let mode = '';

    const setMode = (next: string, text = '') => {
      if (next === mode && (!label.current || label.current.textContent === text)) return;
      mode = next;
      root.current!.dataset.mode = next;
      if (label.current) label.current.textContent = text;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (!visible) {
        visible = true;
        gsap.set([dot.current, ring.current], { x: event.clientX, y: event.clientY });
        root.current!.dataset.visible = 'true';
      }
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest) return;
      if (target.closest(TEXT)) return setMode('text');
      const view = target.closest<HTMLElement>('[data-cursor="view"]');
      if (view) return setMode('view', view.dataset.cursorLabel ?? '');
      if (target.closest('[data-cursor="dot"]')) return setMode('dot');
      if (target.closest(INTERACTIVE)) return setMode('link');
      setMode('');
    };

    const onLeave = () => {
      visible = false;
      root.current!.dataset.visible = 'false';
    };
    const onDown = () => root.current!.setAttribute('data-down', 'true');
    const onUp = () => root.current!.removeAttribute('data-down');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      html.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div ref={root} className="cursor" aria-hidden="true" data-visible="false">
      <div ref={ring} className="cursor__ring">
        <span ref={label} className="cursor__label" />
      </div>
      <div ref={dot} className="cursor__dot" />
    </div>
  );
}
