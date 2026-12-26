import { expect, test, type Page } from '@playwright/test';
import { ALL_PATHS, skipIntro, trackErrors } from './helpers';

test.beforeEach(async ({ page }) => skipIntro(page));

/** The visible navigation: the header bar on desktop, the full-screen menu on phones. */
async function openNav(page: Page, isMobile: boolean, menuLabel = 'Menu') {
  if (!isMobile) return page.locator('header');
  await page.getByRole('button', { name: menuLabel, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

test('main navigation reaches every section with the page transition', async ({ page, isMobile }) => {
  const errors = trackErrors(page);
  await page.goto('/en');
  const targets = [
    { name: 'Work', url: /\/en\/work$/, heading: /work/i },
    { name: 'Services', url: /\/en\/services$/, heading: /services/i },
    { name: 'About', url: /\/en\/about$/, heading: /independent/i },
    { name: 'Contact', url: /\/en\/contact$/, heading: /let's talk/i },
  ];
  for (const target of targets) {
    const nav = await openNav(page, isMobile);
    await nav.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: new RegExp(`^${target.name}`) }).click();
    await expect(page).toHaveURL(target.url);
    await expect(page.locator('h1')).toContainText(target.heading);
    // The curtain lifts again once the new page is in.
    await expect(page.locator('html')).not.toHaveClass(/is-transitioning/);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a click while the curtain is still lifting is not lost', async ({ page, isMobile }) => {
  test.skip(isMobile, 'uses the desktop header');
  await page.goto('/en');
  const nav = page.locator('header').getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await nav.getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/\/en\/services$/);
  await expect(page.locator('.page-curtain')).toBeHidden();
});

test('logo returns home and the active link is marked', async ({ page, isMobile }) => {
  await page.goto('/en/services');
  const nav = await openNav(page, isMobile);
  await expect(nav.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Services/ })).toHaveAttribute('aria-current', 'page');
  if (isMobile) await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'AJK Studio — Home' }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test('language switch keeps the current page', async ({ page, isMobile }) => {
  await page.goto('/en/work/la-perretosa');
  await (await openNav(page, isMobile)).getByRole('link', { name: 'Ver en español' }).click();
  await expect(page).toHaveURL(/\/es\/proyectos\/la-perretosa$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('La Perretosa');
  await expect(page.getByRole('link', { name: /Todos los proyectos/ }).first()).toBeVisible();

  await (await openNav(page, isMobile, 'Menú')).getByRole('link', { name: 'View in English' }).click();
  await expect(page).toHaveURL(/\/en\/work\/la-perretosa$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('mobile menu traps focus and closes with Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the full-screen menu only exists on small screens');
  await page.goto('/en');
  const button = page.getByRole('button', { name: 'Menu', exact: true });
  await button.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});

test("the menu's language switch and tagline keep apart", async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the full-screen menu only exists on small screens');
  // They sit at both ends of one row; the long tagline used to run into "ES".
  for (const width of [0, 320]) {
    if (width) await page.setViewportSize({ width, height: 700 });
    for (const [path, menu, language, tagline] of [
      ['/en', 'Menu', 'Language', /^We create/],
      ['/es', 'Menú', 'Idioma', /^Creamos/],
    ] as const) {
      await page.goto(path);
      await page.getByRole('button', { name: menu, exact: true }).click();
      const dialog = page.getByRole('dialog');
      const switcher = (await dialog.getByRole('group', { name: language }).boundingBox())!;
      const text = (await dialog.getByText(tagline).boundingBox())!;
      expect(text.x - (switcher.x + switcher.width), `${path} at ${width || 'the default'} px`).toBeGreaterThanOrEqual(16);
    }
  }
});

test('every internal link points to an existing page', async ({ page, request }) => {
  test.setTimeout(180_000);
  const seen = new Set<string>();
  for (const path of ALL_PATHS) {
    await page.goto(path);
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
    hrefs.forEach((href) => seen.add(href.split('#')[0]));
  }
  expect(seen.size).toBeGreaterThan(15);
  for (const href of seen) {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
  }
});

test('external links open safely in a new tab', async ({ page }) => {
  for (const path of ['/en/work', '/en/work/bribbon', '/es/proyectos/goat-burger-bar']) {
    await page.goto(path);
    const external = page.locator('a[href^="http"]');
    const count = await external.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(external.nth(i)).toHaveAttribute('target', '_blank');
      await expect(external.nth(i)).toHaveAttribute('rel', /noopener/);
    }
  }
});

test('skip link moves focus to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard navigation');
  await page.goto('/en/services');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator('main#main')).toBeFocused();
});
