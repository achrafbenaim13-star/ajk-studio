import { expect, test } from '@playwright/test';
import { skipIntro } from './helpers';

/**
 * Live previews load the real project websites, so these tests need internet access
 * and depend on those sites being up.
 */
test.beforeEach(async ({ page }) => skipIntro(page));

for (const slug of ['bribbon', 'la-perretosa']) {
  test(`${slug}: the live site runs inside the case study, at desktop and phone sizes`, async ({ page }) => {
    await page.goto(`/en/work/${slug}`);
    await page.locator('#preview').scrollIntoViewIfNeeded();
    await expect(page.locator('iframe')).toHaveCount(0);
    await page.getByRole('button', { name: 'Load the live site' }).click();
    const frame = page.locator('iframe');
    await expect(frame).toHaveAttribute('title', /live website/);
    await expect(frame).toHaveClass(/opacity-100/, { timeout: 45_000 });
    expect(await frame.evaluate((el) => (el as HTMLIFrameElement).style.width)).toBe('1440px');

    const mobile = page.getByRole('button', { name: 'Mobile', exact: true });
    await mobile.click();
    await expect(mobile).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('iframe')).toHaveClass(/opacity-100/, { timeout: 45_000 });
    expect(await page.locator('iframe').evaluate((el) => (el as HTMLIFrameElement).style.width)).toBe('390px');
  });
}

test('a site that forbids framing gets an honest fallback', async ({ page }) => {
  // GOAT Burger Bar sends X-Frame-Options: DENY.
  await page.goto('/en/work/goat-burger-bar');
  await page.locator('#preview').scrollIntoViewIfNeeded();
  await expect(page.getByText(/doesn’t allow being shown inside other websites/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Load the live site' })).toHaveCount(0);
  await expect(page.locator('iframe')).toHaveCount(0);
});
