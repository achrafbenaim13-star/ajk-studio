import type { Page } from '@playwright/test';

/** Every page of the site, as visitors see the URLs in each language. */
export const ROUTES = [
  { en: '/en', es: '/es' },
  { en: '/en/work', es: '/es/proyectos' },
  { en: '/en/work/bribbon', es: '/es/proyectos/bribbon' },
  { en: '/en/work/la-perretosa', es: '/es/proyectos/la-perretosa' },
  { en: '/en/work/goat-burger-bar', es: '/es/proyectos/goat-burger-bar' },
  { en: '/en/services', es: '/es/servicios' },
  { en: '/en/about', es: '/es/estudio' },
  { en: '/en/contact', es: '/es/contacto' },
  { en: '/en/legal-notice', es: '/es/aviso-legal' },
  { en: '/en/privacy', es: '/es/privacidad' },
] as const;

export const ALL_PATHS = ROUTES.flatMap((route) => [route.en, route.es]);

/** Skips the first-visit intro so tests start on the page itself. */
export async function skipIntro(page: Page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('ajk-intro', '1');
    } catch {}
  });
}

/** Collects errors raised by our own page (not by embedded third-party sites). */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const url = message.location().url;
    const origin = page.url().startsWith('http') ? new URL(page.url()).origin : '';
    if (url && origin && !url.startsWith(origin)) return;
    errors.push(`${message.text()} (${url || 'no url'})`);
  });
  return errors;
}

/** Horizontal overflow of the document in CSS pixels (0 when nothing scrolls sideways). */
export function horizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

/**
 * Text that doesn't fit on the current page: a word wider than its box (it spills out or an
 * ancestor cuts it) and line masks cutting letters (accents on capitals, descenders).
 * Masked lines are measured where their reveal ends, so it doesn't have to play first.
 * Ellipsis truncation, the marquee and visually hidden text are left out on purpose.
 */
export async function textFitProblems(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.locator('html.hydrated').waitFor({ state: 'attached' });
  await page.waitForTimeout(300); // SplitText re-splits once the fonts are in
  await page.addStyleTag({ content: '.split-line, .enter-line > * { transform: none !important; animation: none !important; }' });
  return page.evaluate(() => {
    const problems: string[] = [];
    const ctx = document.createElement('canvas').getContext('2d')!;
    const visuallyHidden = (el: Element) => {
      for (let a: Element | null = el; a; a = a.parentElement) {
        const box = a.getBoundingClientRect();
        if (box.width <= 1 && box.height <= 1 && getComputedStyle(a).overflow !== 'visible') return true;
      }
      return false;
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.nodeValue!.replace(/\s+/g, ' ').trim();
      const parent = node.parentElement;
      if (!text || !parent || parent.closest('script, style, noscript, template, .marquee')) continue;
      const style = getComputedStyle(parent);
      if (style.visibility !== 'visible' || visuallyHidden(parent)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
      if (!rects.length) continue;
      const left = Math.min(...rects.map((r) => r.left));
      const right = Math.max(...rects.map((r) => r.right));
      const top = Math.min(...rects.map((r) => r.top));
      const bottom = Math.max(...rects.map((r) => r.bottom));
      const quote = `"${text.slice(0, 40)}"`;

      let block: Element = parent;
      while (block.parentElement && ['inline', 'contents'].includes(getComputedStyle(block).display)) block = block.parentElement;
      const blockStyle = getComputedStyle(block);
      if (blockStyle.textOverflow !== 'ellipsis') {
        const box = block.getBoundingClientRect();
        const spill = Math.max(
          right - (box.right - parseFloat(blockStyle.borderRightWidth) - parseFloat(blockStyle.paddingRight)),
          box.left + parseFloat(blockStyle.borderLeftWidth) + parseFloat(blockStyle.paddingLeft) - left,
        );
        if (spill > 1) problems.push(`${quote} is ${Math.round(spill)}px wider than its box`);
        for (let a: Element | null = block; a && a !== document.documentElement; a = a.parentElement) {
          const s = getComputedStyle(a);
          if (s.overflowX === 'auto' || s.overflowX === 'scroll') break; // it can be scrolled into view
          if (s.overflowX !== 'hidden' && s.overflowX !== 'clip') continue;
          const clip = a.getBoundingClientRect();
          const cut = Math.max(right - clip.right, clip.left - left);
          if (cut > 1) problems.push(`${quote} has ${Math.round(cut)}px cut off by <${a.tagName.toLowerCase()} class="${a.className}">`);
          break;
        }
      }

      const mask = parent.closest('.split-line-mask, .enter-line');
      if (mask && getComputedStyle(mask).overflowY !== 'visible') {
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
        const m = ctx.measureText(style.textTransform === 'uppercase' ? text.toUpperCase() : text);
        const inkTop = top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
        const inkBottom = bottom - m.fontBoundingBoxDescent + m.actualBoundingBoxDescent;
        const edge = mask.getBoundingClientRect();
        if (inkTop < edge.top - 0.5) problems.push(`${quote} has ${(edge.top - inkTop).toFixed(1)}px of its top cut by its line mask`);
        if (inkBottom > edge.bottom + 0.5) problems.push(`${quote} has ${(inkBottom - edge.bottom).toFixed(1)}px of its bottom cut by its line mask`);
      }
    }
    return problems;
  });
}
