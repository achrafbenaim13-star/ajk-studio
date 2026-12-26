import { expect, test } from '@playwright/test';
import { horizontalOverflow, skipIntro, textFitProblems, trackErrors } from './helpers';

test.beforeEach(({ page }) => skipIntro(page));

test('loyalty demo: from the poster to the reward and the reminder', async ({ page, isMobile }) => {
  const errors = trackErrors(page);
  await page.goto('/es/servicios#loyalty');
  await page.locator('html.hydrated').waitFor({ state: 'attached' });
  const demo = page.locator('[data-loyalty-demo]');
  const press = (name: string) => demo.getByRole('button', { name, exact: true }).click();
  const show = async (side: 'Cliente' | 'Comercio') => {
    if (isMobile) await press(side);
  };

  await press('Barbería');
  await expect(demo.getByText('10 sellos: Corte gratis')).toBeVisible();
  await press('Escanear el cartel');
  await expect(demo.getByRole('checkbox')).not.toBeChecked();
  await press('Crear mi tarjeta');
  await press('Guardar en el Wallet');
  await press('Leer tarjeta');
  await press('Poner un sello');
  await show('Cliente');
  await expect(demo.getByText('2 de 10', { exact: true })).toBeVisible();

  await press('Canjea');
  await press('Leer tarjeta');
  await press('Entregar el premio');
  await show('Cliente');
  await expect(demo.getByText('0 de 10', { exact: true })).toBeVisible();

  // No message without consent.
  await press('Vuelve');
  await expect(demo.getByRole('button', { name: /^Al pasar cerca/ })).toBeDisabled();
  await press('Simular que la marca');
  await demo.getByRole('button', { name: /^Al pasar cerca/ }).click();
  await expect(demo.getByRole('button', { name: /^El Patio/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('loyalty demo: every step fits, in both languages', async ({ page }) => {
  for (const path of ['/es/servicios', '/en/services']) {
    await page.goto(path);
    await page.locator('html.hydrated').waitFor({ state: 'attached' });
    const steps = page.locator('[data-loyalty-demo] button[aria-current], [data-loyalty-demo] [aria-current="step"] ~ button');
    await expect(steps).toHaveCount(6);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const group = steps.first().locator('..');
      for (let i = 0; i < 6; i++) {
        await group.getByRole('button').nth(i).click();
        expect(await horizontalOverflow(page), `${path} ${width}px step ${i + 1}`).toBe(0);
      }
      expect(await textFitProblems(page), `${path} ${width}px`).toEqual([]);
      await group.getByRole('button').first().click();
    }
  }
});
