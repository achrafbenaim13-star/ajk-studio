import { expect, test, type Page } from '@playwright/test';
import { ALL_PATHS, skipIntro, trackErrors } from './helpers';

test.beforeEach(async ({ page }) => skipIntro(page));

const EMAIL = 'abhcontacto@gmail.com';
const CHAT = 'https://wa.me/34644603753';
// The prefilled message, exactly as the brief gives it for Spanish (translated for English).
const WHATSAPP = {
  es: `${CHAT}?text=Hola%2C%20he%20visitado%20la%20web%20de%20AJK%20Studio%20y%20me%20gustar%C3%ADa%20solicitar%20informaci%C3%B3n%20sobre%20vuestros%20servicios.`,
  en: `${CHAT}?text=${encodeURIComponent("Hi, I've visited the AJK Studio website and I'd like to request information about your services.")}`,
};
const LABEL = { es: 'Escríbenos por WhatsApp (se abre en una pestaña nueva)', en: 'Message us on WhatsApp (opens in a new tab)' };

const floating = (page: Page) => page.locator('.wa-float');
const floatingLink = (page: Page) => page.locator('.wa-float a');

/** Opens a page and waits until KeepClear has decided whether the button shows. */
async function hydrated(page: Page, path: string) {
  await page.goto(path);
  await page.locator('.wa-float[data-hidden]').waitFor({ state: 'attached' });
}

async function scrollTo(page: Page, y: number | 'bottom') {
  await page.evaluate((top) => window.scrollTo(0, top === 'bottom' ? document.documentElement.scrollHeight : top), y);
}

test.describe('floating WhatsApp button', () => {
  test('is on every page in both languages, once, and opens the chat safely', async ({ page }) => {
    test.setTimeout(120_000);
    for (const path of [...ALL_PATHS, '/es/esta-pagina-no-existe']) {
      await page.goto(path);
      const lang = path.startsWith('/es') ? 'es' : 'en';
      await expect(floating(page), path).toHaveCount(1);
      const link = floatingLink(page);
      await expect(link, path).toHaveAttribute('href', WHATSAPP[lang]);
      await expect(link, path).toHaveAttribute('target', '_blank');
      await expect(link, path).toHaveAttribute('rel', 'noopener noreferrer');
      // The attribute, not the computed name: wherever the button has stepped aside it is out
      // of the accessibility tree too, and has no name (checked where it shows, below).
      await expect(link, path).toHaveAttribute('aria-label', LABEL[lang]);
    }
  });

  test('sits in its corner at its size and steps aside for the footer', async ({ page, isMobile }) => {
    await hydrated(page, '/en/services');
    const link = floatingLink(page);
    await expect(link).toBeVisible();
    await expect(page.getByRole('link', { name: LABEL.en })).toBeVisible();
    await page.waitForTimeout(1900); // entrance
    const box = (await link.boundingBox())!;
    const viewport = page.viewportSize()!;
    const [size, offset] = isMobile ? [52, 16] : [56, 24];
    expect(Math.round(box.width)).toBe(size);
    expect(Math.round(box.height)).toBe(size);
    expect(Math.round(viewport.width - box.x - box.width)).toBe(offset);
    expect(Math.round(viewport.height - box.y - box.height)).toBe(offset);

    await scrollTo(page, 'bottom');
    await expect(floating(page)).toHaveAttribute('data-hidden', 'true');
    await expect(link).toBeHidden();
    await scrollTo(page, 0);
    await expect(link).toBeVisible();
  });

  test("waits for the home page's own buttons to leave its corner", async ({ page }) => {
    await hydrated(page, '/es');
    await expect(floatingLink(page)).toBeHidden();
    await scrollTo(page, 320);
    await expect(floatingLink(page)).toBeVisible();
  });

  test('never covers the contact form', async ({ page }) => {
    await hydrated(page, '/es/contacto');
    const submit = page.getByRole('button', { name: 'Enviar solicitud' });
    await submit.scrollIntoViewIfNeeded();
    await expect(floatingLink(page)).toBeHidden();
    await page.getByLabel(/^Sobre el proyecto/).scrollIntoViewIfNeeded();
    await expect(floatingLink(page)).toBeHidden();
  });

  test("doesn't cover a control where the visitor can't scroll it away: the top and the bottom of each page", async ({ page }) => {
    test.setTimeout(180_000);
    for (const path of ALL_PATHS) {
      await hydrated(page, path);
      for (const position of ['top', 'bottom'] as const) {
        if (position === 'bottom') await scrollTo(page, 'bottom');
        await page.waitForTimeout(700);
        const covered = await page.evaluate(() => {
          const wrap = document.querySelector('.wa-float')!;
          if (getComputedStyle(wrap).visibility === 'hidden') return [];
          const b = wrap.querySelector('a')!.getBoundingClientRect();
          return [...document.querySelectorAll('a, button, input, textarea, select, label')]
            .filter((el) => !wrap.contains(el) && getComputedStyle(el).visibility !== 'hidden')
            // A large media card (an image link with no text) stays clickable around the button.
            .filter((el) => el.textContent?.trim() || !el.querySelector('img'))
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom;
            })
            .map((el) => `<${el.tagName.toLowerCase()}> ${el.textContent?.trim().slice(0, 40)}`);
        });
        expect(covered, `${path} at the ${position}`).toEqual([]);
      }
    }
  });

  test('stays a single button across page transitions', async ({ page, isMobile }) => {
    const errors = trackErrors(page);
    await hydrated(page, '/en/about');
    if (isMobile) await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const nav = isMobile ? page.getByRole('dialog') : page.locator('header');
    await nav.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /^Services/ }).click();
    await expect(page).toHaveURL(/\/en\/services$/);
    await expect(page.locator('html')).not.toHaveClass(/is-transitioning/);
    await expect(floating(page)).toHaveCount(1);
    await expect(floatingLink(page)).toBeVisible();
    expect(errors, errors.join('\n')).toEqual([]);
  });

  test('shows its tooltip on hover and on keyboard focus, on desktop only', async ({ page, isMobile }) => {
    const tip = page.locator('.wa-float__tip');
    await hydrated(page, '/es/servicios');
    await page.waitForTimeout(1900);
    if (isMobile) {
      await expect(tip).toBeHidden();
      return;
    }
    await expect(tip).toBeHidden();
    await floatingLink(page).hover();
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText('¿Hablamos de tu proyecto?');
    // The custom cursor keeps only its dot here: its ring, the size of the button, looked misprinted.
    await expect(page.locator('.cursor')).toHaveAttribute('data-mode', 'dot');
    await page.mouse.move(200, 300);
    await expect(tip).toBeHidden();

    await hydrated(page, '/en/services');
    await page.keyboard.press('Shift+Tab'); // the last stop of the page
    await expect(floatingLink(page)).toBeFocused();
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText("Let's talk about your project");
  });
});

test.describe('floating WhatsApp button with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('appears without moving: no entrance, no ripple, no lift', async ({ page }) => {
    await hydrated(page, '/en/services');
    await expect(floatingLink(page)).toBeVisible();
    const motion = await page.evaluate(() => {
      const button = document.querySelector('.wa-float__button')!;
      return {
        entrance: getComputedStyle(document.querySelector('.wa-float__inner')!).animationName,
        ripple: getComputedStyle(button, '::after').animationName,
        opacity: getComputedStyle(document.querySelector('.wa-float__inner')!).opacity,
      };
    });
    expect(motion).toEqual({ entrance: 'none', ripple: 'none', opacity: '1' });
  });
});

test.describe('contact details', () => {
  test('the contact page lists the email and WhatsApp, and the demo notice points to them', async ({ page }) => {
    await page.goto('/es/contacto');
    const details = page.locator('dl');
    await expect(details.getByRole('link', { name: EMAIL })).toHaveAttribute('href', `mailto:${EMAIL}`);
    const whatsapp = details.getByRole('link', { name: /\+34 644 603 753/ });
    await expect(whatsapp).toHaveAttribute('href', CHAT);
    await expect(whatsapp).toHaveAttribute('target', '_blank');
    await expect(whatsapp).toHaveAttribute('rel', /noopener/);

    const note = page.getByRole('note');
    await expect(note).toContainText('ningún mensaje se enviará ni se guardará');
    await expect(note.getByRole('link', { name: EMAIL })).toHaveAttribute('href', `mailto:${EMAIL}`);
    await expect(note.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', CHAT);
  });

  test('the footer and the home call to action carry both channels', async ({ page }) => {
    await page.goto('/en');
    for (const area of [page.locator('footer'), page.locator('[data-page-cta]')]) {
      await expect(area.getByRole('link', { name: EMAIL })).toHaveAttribute('href', `mailto:${EMAIL}`);
      await expect(area.getByRole('link', { name: /WhatsApp \+34 644 603 753/ })).toHaveAttribute('href', CHAT);
    }
  });

  test('the structured data and the legal texts use the same email', async ({ page }) => {
    await page.goto('/es');
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
    expect(data['@graph'][0].email).toBe(EMAIL);
    for (const path of ['/es/aviso-legal', '/en/privacy']) {
      await page.goto(path);
      await expect(page.locator('main')).toContainText(EMAIL);
      await expect(page.locator('main')).not.toContainText(/\[\[(Contact email|Email de contacto)\]\]/);
    }
  });
});
