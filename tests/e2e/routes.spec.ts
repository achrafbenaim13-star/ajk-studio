import { expect, test } from '@playwright/test';
import { ALL_PATHS, ROUTES, skipIntro, trackErrors } from './helpers';

test.beforeEach(async ({ page }) => skipIntro(page));

for (const path of ALL_PATHS) {
  test(`renders ${path}`, async ({ page }) => {
    const errors = trackErrors(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);

    const lang = path.startsWith('/es') ? 'es' : 'en';
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main#main')).toBeVisible();

    // SEO basics: title, description, canonical and hreflang alternates.
    await expect(page).toHaveTitle(/AJK Studio/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{30,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path.replace(/\//g, '\\/')}$`));
    for (const hreflang of ['en', 'es', 'x-default']) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${hreflang}"]`)).toHaveCount(1);
    }
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /^https?:\/\/.+\.(png|jpg)/);

    // Every image has an alt attribute (empty for decorative ones).
    expect(await page.locator('img:not([alt])').count()).toBe(0);

    await page.waitForTimeout(500);
    expect(errors, errors.join('\n')).toEqual([]);
  });
}

test('alternates point to the same page in the other language', async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route.en);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', new RegExp(`${route.es}$`));
  }
});

test('unknown pages answer 404 with a way back', async ({ page }) => {
  for (const path of ['/en/does-not-exist', '/es/proyectos/no-existe', '/en/work/unknown', '/fr']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.locator('main a[href="/en"], main a[href="/es"]').count(), path).toBeGreaterThan(0);
  }
});

test('the root redirects to a language', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/(en|es)$/);
});

test('sitemap, robots and manifest are served', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  for (const route of ROUTES.slice(0, 8)) {
    expect(xml).toContain(`${route.en}</loc>`);
    expect(xml).toContain(`${route.es}</loc>`);
  }
  expect(xml).not.toContain('/dev/');
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain('Sitemap:');
  expect((await request.get('/manifest.webmanifest')).ok()).toBeTruthy();
  for (const og of ['/og/og-en.png', '/og/og-es.png', '/og/work-bribbon-en.jpg', '/og/work-goat-burger-bar-es.jpg']) {
    expect((await request.get(og)).ok(), og).toBeTruthy();
  }
});

test('development-only routes are not available in production', async ({ request }) => {
  expect((await request.get('/en/dev/sculpture')).status()).toBe(404);
  expect((await request.get('/en/dev/og')).status()).toBe(404);
});
