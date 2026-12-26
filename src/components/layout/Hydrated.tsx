'use client';

import { useLayoutEffect } from 'react';

/**
 * Marks the document as hydrated, which renders the sections deferred with
 * data-defer-render (globals.css). It sits before every other client component in the
 * layout, so its layout effect runs first: by the time ScrollTrigger and the other
 * effects measure the page, the whole layout is real.
 */
export function Hydrated() {
  useLayoutEffect(() => {
    document.documentElement.classList.add('hydrated');
  }, []);
  return null;
}
