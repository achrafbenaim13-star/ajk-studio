/**
 * Lab measurement of Core Web Vitals (LCP, CLS, INP) on a running build.
 *
 *   npm run build && npm run start          (in one terminal)
 *   npm run vitals                          (in another)
 *
 * Env: BASE_URL (default http://localhost:3000), RUNS (default 3), PAGES (comma separated).
 * Each run is a cold first visit in a fresh browser context, so the intro plays and
 * nothing is cached. The phone profile applies Lighthouse's mobile settings directly
 * through DevTools (Pixel 7, 4× CPU slowdown, 150 ms RTT, 1.6 Mbps down / 750 Kbps up).
 * These are lab numbers from one machine: field data on Vercel will differ.
 *
 * "Visible" is measured here too: the moment the page's headline (its first line, the
 * largest text on screen) has risen halfway into view and, on a first visit, the intro
 * curtain has lifted past it. Chrome's LCP registers content when it is first painted
 * (entrances start at 1 % opacity, see globals.css), not when it has finished appearing;
 * "visible" is the honest number for when people can read the page. Those animations run
 * on the compositor, so it is computed from their real start times and easing (Web
 * Animations API) rather than observed from the main thread, whose frames can arrive late
 * while hydration keeps it busy. The main-thread observation is printed next to it (rAF).
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { chromium, devices } from '@playwright/test';

const BASE = (process.env.BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const RUNS = Number(process.env.RUNS ?? 3);
const PAGES = (process.env.PAGES ?? '/en,/en/work,/en/work/bribbon,/en/services,/en/about,/en/contact,/es').split(',');

const PROFILES = {
  desktop: { context: { viewport: { width: 1440, height: 900 } }, cpu: 1, network: null },
  mobile: {
    context: { ...devices['Pixel 7'] },
    cpu: 4,
    network: { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 },
  },
};

const LIMITS = { lcp: 2500, cls: 0.1, inp: 200 };

/** Runs in the page before any of its scripts. */
function observe() {
  const v = (window.__vitals = { lcp: 0, lcpElement: '', cls: 0, interactions: {}, longTasks: [], headline: 0, intro: null });
  const watch = () => {
    const now = performance.now();
    if (!v.headline) {
      const line = document.querySelector('h1 .enter-line > *') ?? document.querySelector('h1');
      if (line) {
        const style = getComputedStyle(line);
        const shift = style.transform && style.transform !== 'none' ? new DOMMatrixReadOnly(style.transform).m42 : 0;
        if (shift < line.getBoundingClientRect().height * 0.5 && Number(style.opacity) > 0.5) v.headline = now;
      }
    }
    // The intro is removed a few seconds in, so its curtain timing is kept as soon as it starts.
    if (!v.intro) {
      const lift = document.querySelector('.intro')?.getAnimations().find((a) => a.animationName === 'intro-out');
      if (lift && lift.startTime !== null) {
        const { delay, duration } = lift.effect.getComputedTiming();
        v.intro = { start: Number(lift.startTime), delay, duration, easing: lift.effect.getKeyframes()[0]?.easing ?? 'linear' };
      }
    }
    if ((!v.headline || !v.intro) && now < 8000) requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
  let session = 0;
  let sessionStart = 0;
  let previous = 0;
  const describe = (el) => {
    if (!el) return '';
    const cls = typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : '';
    return `${el.tagName.toLowerCase()}${cls}`;
  };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      v.lcp = entry.startTime;
      v.lcpElement = describe(entry.element) || entry.url;
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      // Session windows, as in the web-vitals library: gaps under 1 s, windows up to 5 s.
      if (session && entry.startTime - previous < 1000 && entry.startTime - sessionStart < 5000) session += entry.value;
      else {
        session = entry.value;
        sessionStart = entry.startTime;
      }
      previous = entry.startTime;
      v.cls = Math.max(v.cls, session);
    }
  }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.interactionId) continue;
      v.interactions[entry.interactionId] = Math.max(v.interactions[entry.interactionId] ?? 0, entry.duration);
    }
  }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) v.longTasks.push(entry.duration);
  }).observe({ type: 'longtask', buffered: true });
}

const read = (page) =>
  page.evaluate(() => {
    const v = window.__vitals;
    const resources = performance.getEntriesByType('resource');
    const nav = performance.getEntriesByType('navigation')[0];
    const kb = (entries) => Math.round(entries.reduce((sum, e) => sum + (e.transferSize || 0), 0) / 1024);

    /** Progress of a CSS timing function at x (0..1): cubic-bezier, ease or linear. */
    const easing = (css) => {
      const named = { ease: '0.25, 0.1, 0.25, 1', 'ease-out': '0, 0, 0.58, 1', 'ease-in-out': '0.42, 0, 0.58, 1', 'ease-in': '0.42, 0, 1, 1' };
      const args = named[css] ?? /cubic-bezier\(([^)]+)\)/.exec(css ?? '')?.[1];
      if (!args) return (x) => x;
      const [x1, y1, x2, y2] = args.split(',').map(Number);
      const curve = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
      return (x) => {
        let lo = 0;
        let hi = 1;
        for (let i = 0; i < 40; i++) {
          const mid = (lo + hi) / 2;
          if (curve(mid, x1, x2) < x) lo = mid;
          else hi = mid;
        }
        return curve((lo + hi) / 2, y1, y2);
      };
    };
    /** First x (0..1) where the eased progress passes target. */
    const reach = (ease, target) => {
      let x = 0;
      while (x < 1 && ease(x) < target) x += 0.001;
      return Math.min(1, x);
    };

    // On screen: the headline's first line starts 100% + 0.4em below its mask (globals.css,
    // enter-line) and counts once less than half its height is left to rise.
    let screen = 0;
    const line = document.querySelector('h1 .enter-line > *');
    const rise = line?.getAnimations().find((a) => a.animationName === 'enter-line');
    if (line && rise && rise.startTime !== null) {
      const { delay, duration } = rise.effect.getComputedTiming();
      const height = line.offsetHeight;
      const shift = height + 0.4 * parseFloat(getComputedStyle(line).fontSize);
      screen = Number(rise.startTime) + delay + reach(easing(rise.effect.getKeyframes()[0]?.easing), 1 - height / 2 / shift) * duration;
      // First visit: the intro curtain lifts from the bottom; its edge must be above the line's middle.
      if (v.intro) {
        const box = line.getBoundingClientRect();
        const middle = box.top + window.scrollY + box.height / 2;
        const lifted = v.intro.start + v.intro.delay + reach(easing(v.intro.easing), 1 - middle / window.innerHeight) * v.intro.duration;
        screen = Math.max(screen, lifted);
      }
    }

    return {
      lcp: Math.round(v.lcp),
      visible: Math.round(screen || v.headline),
      rafVisible: Math.round(v.headline),
      lcpElement: v.lcpElement,
      cls: Number(v.cls.toFixed(4)),
      tbt: Math.round(v.longTasks.reduce((sum, d) => sum + Math.max(0, d - 50), 0)),
      inp: Math.round(Math.max(0, ...Object.values(v.interactions))),
      interactions: Object.keys(v.interactions).length,
      totalKB: kb(resources) + Math.round((nav?.transferSize ?? 0) / 1024),
      jsKB: kb(resources.filter((e) => e.initiatorType === 'script' || /\.js(\?|$)/.test(e.name))),
    };
  });

/** Ordinary interactions people make on each page (INP only counts clicks, taps and keys). */
async function interact(page, path, profile) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(120);
  }
  if (profile === 'mobile') {
    const menu = page.getByRole('button', { name: /^(Menu|Menú)$/ });
    await menu.click();
    await page.waitForTimeout(900);
    await page.getByRole('dialog').getByRole('button', { name: /^(Close|Cerrar)$/ }).click();
    await page.waitForTimeout(900);
  }
  if (path.endsWith('/contact') || path.endsWith('/contacto')) {
    const name = page.locator('input[name="name"]');
    await name.scrollIntoViewIfNeeded();
    await name.click();
    await page.keyboard.type('Ana', { delay: 80 });
    await page.locator('label').filter({ hasText: /^(Website|Web)$/ }).first().click();
    await page.waitForTimeout(200);
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(600);
  }
  if (path.endsWith('/services') || path.endsWith('/servicios')) {
    const summary = page.locator('details summary').first();
    await summary.scrollIntoViewIfNeeded();
    await summary.click();
    await page.waitForTimeout(400);
    await summary.click();
    await page.waitForTimeout(400);
  }
  if (/\/(work|proyectos)\/.+/.test(path)) {
    const mobile = page.getByRole('button', { name: /^(Mobile|Móvil)$/ });
    await mobile.scrollIntoViewIfNeeded();
    await mobile.click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /^(Desktop|Escritorio)$/ }).click();
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(500);
}

async function measure(browser, profileName, path) {
  const profile = PROFILES[profileName];
  const context = await browser.newContext(profile.context);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  if (profile.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  if (profile.network) {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', profile.network);
  }
  await page.addInitScript(observe);
  await page.goto(BASE + path, { waitUntil: 'load', timeout: 90_000 });
  await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const loaded = await read(page);

  // Scroll through the whole page: layout shifts after load count towards CLS too.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round((profile.context.viewport?.height ?? 800) * 0.7);
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(140);
  }
  await page.waitForTimeout(800);
  await interact(page, path, profileName);
  const after = await read(page);
  await context.close();
  return { ...loaded, cls: after.cls, inp: after.inp, interactions: after.interactions, totalKB: after.totalKB, jsKB: after.jsKB };
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11'],
});
const results = [];
for (const profile of Object.keys(PROFILES)) {
  for (const path of PAGES) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push(await measure(browser, profile, path));
    const row = {
      profile,
      path,
      lcp: median(runs.map((r) => r.lcp)),
      visible: median(runs.map((r) => r.visible)),
      rafVisible: median(runs.map((r) => r.rafVisible)),
      cls: median(runs.map((r) => r.cls)),
      inp: median(runs.map((r) => r.inp)),
      tbt: median(runs.map((r) => r.tbt)),
      jsKB: median(runs.map((r) => r.jsKB)),
      totalKB: median(runs.map((r) => r.totalKB)),
      lcpElement: runs.at(-1).lcpElement,
      runs,
    };
    results.push(row);
    const ok = (value, limit) => (value <= limit ? 'ok ' : 'OVER');
    console.log(
      `${profile.padEnd(8)} ${path.padEnd(22)} LCP ${String(row.lcp).padStart(5)} ms ${ok(row.lcp, LIMITS.lcp)} | visible ${String(row.visible).padStart(5)} ms ${ok(row.visible, LIMITS.lcp)} (rAF ${String(row.rafVisible).padStart(5)}) | CLS ${row.cls.toFixed(3)} ${ok(row.cls, LIMITS.cls)} | INP ${row.inp ? `${row.inp} ms` : '<16 ms'} ${ok(row.inp, LIMITS.inp)} | TBT ${row.tbt} ms | JS ${row.jsKB} KB / total ${row.totalKB} KB | LCP element: ${row.lcpElement}`,
    );
  }
}
await browser.close();
await mkdir('.captures', { recursive: true });
await writeFile('.captures/vitals.json', JSON.stringify({ base: BASE, runs: RUNS, date: new Date().toISOString(), results }, null, 2));
console.log('\nSaved .captures/vitals.json');
