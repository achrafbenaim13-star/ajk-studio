import { expect, test } from '@playwright/test';
import { skipIntro } from './helpers';

test.beforeEach(async ({ page }) => skipIntro(page));

test('shows validation errors and keeps the visitor on the form', async ({ page }) => {
  await page.goto('/en/contact');
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Please review the highlighted fields.' })).toBeVisible();
  const name = page.getByLabel(/^Name/);
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('You need to accept the privacy policy.')).toBeVisible();

  const email = page.getByLabel(/^Email/);
  await email.fill('not-an-email');
  await email.blur();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page).toHaveURL(/\/en\/contact$/);
});

test('demo mode validates and says clearly that nothing was sent', async ({ page }) => {
  await page.goto('/es/contacto');
  await expect(page.getByRole('note').filter({ hasText: 'Modo demo' })).toBeVisible();
  await page.getByLabel(/^Nombre/).fill('Persona de prueba');
  await page.getByLabel(/^Email/).fill('prueba@example.com');
  await page.getByLabel(/^Empresa/).fill('Estudio de prueba');
  await page.locator('label').filter({ hasText: 'Sistema de reservas' }).click();
  await page.locator('label').filter({ hasText: 'No estoy seguro' }).click();
  await page.getByLabel(/^Sobre el proyecto/).fill('Necesitamos una web nueva con reservas online y dos idiomas.');
  await page.getByRole('checkbox').check();

  const apiResponse = page.waitForResponse('**/api/contact');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  const response = await apiResponse;
  expect(await response.json()).toEqual({ ok: true, mode: 'demo' });

  const status = page.getByRole('status').filter({ hasText: 'no se ha enviado nada' });
  await expect(status).toBeVisible();
  await expect(status.getByRole('heading')).toBeFocused();
  await status.getByRole('button', { name: 'Escribir otro mensaje' }).click();
  await expect(page.getByLabel(/^Nombre/)).toHaveValue('');
});

test('budget options match the brief', async ({ page }) => {
  await page.goto('/es/contacto');
  const budget = page.getByRole('group', { name: /Presupuesto/ });
  for (const option of ['Menos de 500 €', '500–1.000 €', '1.000–2.500 €', '2.500–5.000 €', 'Más de 5.000 €', 'No estoy seguro']) {
    await expect(budget.getByText(option, { exact: true })).toBeVisible();
  }
});

test('the API validates on the server too', async ({ request }) => {
  const invalid = await request.post('/api/contact', { data: { name: 'x' } });
  expect(invalid.status()).toBe(422);
  const malformed = await request.post('/api/contact', { data: Buffer.from('{not json'), headers: { 'Content-Type': 'application/json' } });
  expect(malformed.status()).toBe(400);
  const valid = { name: 'Test', email: 'test@example.com', projectType: 'website', budget: 'unsure', description: 'x'.repeat(30), consent: true };
  const demo = await request.post('/api/contact', { data: valid });
  expect(await demo.json()).toEqual({ ok: true, mode: 'demo' });
  const bot = await request.post('/api/contact', { data: { ...valid, website: 'spam' } });
  expect(bot.status()).toBe(200);
});
