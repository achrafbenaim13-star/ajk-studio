import { expect, test } from '@playwright/test';
import { ALL_PATHS, horizontalOverflow, skipIntro, textFitProblems } from './helpers';

test.describe('layout and motion', () => {
  test.beforeEach(async ({ page }) => skipIntro(page));

  test('no page scrolls sideways', async ({ page }) => {
    test.setTimeout(120_000);
    for (const path of ALL_PATHS) {
      await page.goto(path);
      expect(await horizontalOverflow(page), path).toBeLessThanOrEqual(0);
    }
  });

  test('no page scrolls sideways at common widths', async ({ page, isMobile }) => {
    test.skip(isMobile, 'covered by the phone project');
    test.setTimeout(240_000);
    for (const width of [360, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 860 });
      for (const path of ALL_PATHS) {
        await page.goto(path);
        expect(await horizontalOverflow(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
    }
  });

  test('every word fits its box and no line mask cuts its letters', async ({ page, isMobile }) => {
    test.setTimeout(300_000);
    // Long Spanish words ("trabajamos", "INDEPENDIENTES") and accented capitals ("CÓMO") are
    // what break first, at the edges of the size ranges.
    for (const width of isMobile ? [0, 320] : [0, 768, 1024, 1920]) {
      if (width) await page.setViewportSize({ width, height: 900 });
      for (const path of [...ALL_PATHS, '/es/esta-pagina-no-existe']) {
        await page.goto(path);
        expect(await textFitProblems(page), `${path} at ${width || 'the default'} px`).toEqual([]);
      }
    }
  });

  test('the hero shows the sculpture: WebGL when available, poster otherwise', async ({ page }) => {
    await page.goto('/en');
    const stage = page.locator('.stage[data-track="hero"]');
    await expect(stage.locator('img.is-current')).toBeVisible();
    await expect(stage).toHaveAttribute('data-quality', /^(high|low|off)$/);
    if ((await stage.getAttribute('data-quality')) !== 'off') {
      await expect(stage).toHaveAttribute('data-ready', 'true', { timeout: 20_000 });
      await expect(stage.locator('canvas')).toHaveCount(1);
      // The canvas fills the stage exactly, so it lines up with the poster it replaces
      // (it mounts while the stage is still scaling in).
      await page.waitForTimeout(2500);
      const size = await stage.evaluate((el) => {
        const canvas = el.querySelector('canvas')!;
        return { canvas: [canvas.clientWidth, canvas.clientHeight], stage: [el.clientWidth, el.clientHeight] };
      });
      expect(Math.abs(size.canvas[0] - size.stage[0])).toBeLessThanOrEqual(1);
      expect(Math.abs(size.canvas[1] - size.stage[1])).toBeLessThanOrEqual(1);
    }
  });

  test('the A/B/H reveal follows the scroll', async ({ page }) => {
    await page.goto('/en');
    const section = page.locator('[data-stage="reveal"]');
    const { top, range } = await section.evaluate((el) => ({
      top: el.getBoundingClientRect().top + window.scrollY,
      range: (el as HTMLElement).offsetHeight - window.innerHeight,
    }));
    const rows = section.locator('ol li');
    for (const [progress, index] of [
      [0.22, 0],
      [0.51, 1],
      [0.79, 2],
    ] as const) {
      await page.evaluate((y) => window.scrollTo(0, y), top + range * progress);
      await expect(rows.nth(index)).toHaveClass(/text-paper/);
    }
  });

  test('sections deferred for the first frame are rendered once the page hydrates', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveClass(/\bhydrated\b/);
    const states = await page.locator('[data-defer-render]').evaluateAll((elements) => elements.map((el) => getComputedStyle(el).contentVisibility));
    expect(states.length).toBeGreaterThan(0);
    expect(states.filter((state) => state !== 'visible')).toEqual([]);
  });

  test('the studio clock is written while the page is parsed, without waiting for hydration', async ({ page }) => {
    await page.route(/\/_next\/static\/chunks\/.+\.js$/, (route) => route.abort());
    await page.clock.install({ time: new Date('2026-10-19T01:59:30Z') }); // 03:59:30 in Madrid (CEST)
    await page.goto('/en/contact');
    await expect(page.locator('dd .tabular-nums')).toHaveText(/^03:59/);
  });

  test('the studio clock keeps the time current', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-10-19T01:59:30Z') });
    await page.goto('/en/contact');
    const clock = page.locator('dd .tabular-nums');
    await expect(clock).toHaveText(/^03:59/);
    await page.clock.fastForward('00:45');
    await expect(clock).toHaveText(/^04:00/);
  });

  test("hovering what faded in doesn't move Chrome's LCP", async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover needs a mouse');
    test.setTimeout(90_000);
    // Content painted at opacity 0 would be registered at its next repaint, e.g. a hover.
    for (const path of ['/en', '/en/services', '/en/contact']) {
      await page.goto(path);
      await page.waitForTimeout(2500);
      const points = await page.evaluate(() =>
        [...document.querySelectorAll('main a, main button, main label')]
          .map((el) => el.getBoundingClientRect())
          .filter((box) => box.width > 0 && box.top >= 0 && box.bottom <= window.innerHeight)
          .map((box) => [box.left + box.width / 2, box.top + box.height / 2]),
      );
      for (const [x, y] of points) {
        await page.mouse.move(x, y, { steps: 3 });
        await page.waitForTimeout(150);
      }
      const lcp = await page.evaluate(
        () =>
          new Promise<number>((resolve) =>
            new PerformanceObserver((list) => resolve(Math.max(...list.getEntries().map((entry) => entry.startTime)))).observe({
              type: 'largest-contentful-paint',
              buffered: true,
            }),
          ),
      );
      expect(lcp, path).toBeLessThan(2000);
    }
  });

  test('scrolling the home page reveals every section', async ({ page }) => {
    await page.goto('/en');
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1200);
    // Elements animated in on scroll end fully visible.
    const hidden = await page.locator('[data-reveal]').evaluateAll((elements) =>
      elements.filter((el) => Number(getComputedStyle(el).opacity) < 0.99).map((el) => el.textContent?.trim().slice(0, 40)),
    );
    expect(hidden).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test.beforeEach(async ({ page }) => skipIntro(page));

  test('gets the static poster, no WebGL and visible content', async ({ page }) => {
    await page.goto('/en');
    const stage = page.locator('.stage[data-track="hero"]');
    await expect(stage).toHaveAttribute('data-quality', 'off');
    await expect(stage.locator('canvas')).toHaveCount(0);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.intro')).toBeHidden();
  });
});

test.describe('first visit', () => {
  test('plays the intro once per session', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'domcontentloaded' });
    expect(await page.evaluate(() => document.documentElement.classList.contains('intro-seen'))).toBe(false);
    await expect(page.locator('html')).toHaveClass(/intro-seen/, { timeout: 6_000 });
    await expect(page.locator('.intro')).toBeHidden();
    await expect(page.locator('h1')).toBeVisible();

    await page.goto('/en/work', { waitUntil: 'domcontentloaded' });
    expect(await page.evaluate(() => document.documentElement.classList.contains('intro-seen'))).toBe(true);
  });
});
