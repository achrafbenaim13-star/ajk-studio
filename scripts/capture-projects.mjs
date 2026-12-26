#!/usr/bin/env node
/**
 * Captures real screenshots of the portfolio projects and writes optimised WebP
 * files to `public/projects/`, plus a manifest with their dimensions in
 * `src/data/captures.json` (read by the case-study pages).
 *
 *   npm run capture                          -> every project
 *   npm run capture -- bribbon               -> only one project (slug from PROJECTS)
 *   npm run capture -- bribbon desktop,mobile -> only some shots of a project
 *
 * Uses the Google Chrome already installed on the machine (playwright-core,
 * channel "chrome"), with GPU flags so WebGL scenes render as a visitor sees them.
 * Nothing is submitted on the captured sites: the script only scrolls, skips
 * intros and opens menus or filters.
 * Cookie banners are hidden, never answered.
 *
 * To add a project: append an entry to PROJECTS, run the script, then reference
 * the generated ids from `src/data/projects`.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'projects');
const RAW_DIR = path.join(ROOT, '.captures');
const MANIFEST = path.join(ROOT, 'src', 'data', 'captures.json');

const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, resize: 2400 },
  page: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, resize: 1000 },
  mobile: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
    resize: 1080,
  },
};

/**
 * Per project: `prepare` lists controls clicked once after each load (an intro's
 * "skip" button), `hide` lists elements hidden with CSS. A shot's `offset` scrolls
 * that many pixels past its target (or back, if negative), for scroll-driven sections
 * caught mid-way; `click` lists controls clicked, in order, before the screenshot.
 */
const PROJECTS = [
  {
    slug: 'bribbon',
    origin: 'https://bribbonupload.vercel.app',
    settle: 4000,
    prepare: ['[data-intro-skip]'],
    // The Google rating on this demo is an example value (its README says so): it is
    // left out of the screenshots, together with the cookie bar.
    hide: ['.cookie-bar', '.g-badge', '.stats .stat:first-child'],
    shots: [
      { id: 'desktop', device: 'desktop', path: '/', target: 'top' },
      { id: 'film', device: 'desktop', path: '/', target: '.film', offset: 1400 },
      { id: 'featured', device: 'desktop', path: '/', target: '.featured' },
      // The menu with its allergen filter open and one allergen (gluten) left out.
      { id: 'menu', device: 'desktop', path: '/carta', target: '#barra', offset: -160, click: ['[data-carta-filter-btn]', '#carta-allergens button'] },
      { id: 'set-menu', device: 'desktop', path: '/menu-del-dia', target: '.sheet-wrap', offset: -40 },
      { id: 'events', device: 'desktop', path: '/eventos', target: '#propuesta', offset: -140 },
      // The 3D room loads three.js on demand: give it time.
      { id: 'room', device: 'desktop', path: '/reservas', target: '#sala', settle: 8000 },
      { id: 'mobile', device: 'mobile', path: '/', target: 'top' },
      { id: 'mobile-menu', device: 'mobile', path: '/carta', target: 'top' },
      { id: 'mobile-booking', device: 'mobile', path: '/reservas', target: 'top' },
    ],
  },
  {
    slug: 'perretosa',
    origin: 'https://laperretosa-web.vercel.app',
    settle: 4000,
    // The site's own cursor follows the mouse on desktop; without a visitor it sits in a corner.
    // The location section shares its row with TripAdvisor reviews and a rating that
    // could not be checked here, so it is not captured.
    hide: ['.pointer-events-none.fixed.rounded-full.z-\\[100\\]'],
    shots: [
      { id: 'desktop', device: 'desktop', path: '/', target: 'top' },
      { id: 'dishes', device: 'desktop', path: '/', target: 'h2:has-text("De la brasa al arroz")' },
      { id: 'signature', device: 'desktop', path: '/', target: 'h2:has-text("Del chuletón")' },
      { id: 'menu', device: 'desktop', path: '/carta', target: 'top' },
      { id: 'rice', device: 'desktop', path: '/carta', target: '#arroces' },
      { id: 'booking', device: 'desktop', path: '/reservas', target: 'top' },
      { id: 'contact', device: 'desktop', path: '/contacto', target: 'top' },
      { id: 'mobile', device: 'mobile', path: '/', target: 'top' },
      { id: 'mobile-menu', device: 'mobile', path: '/carta', target: 'top' },
      { id: 'mobile-booking', device: 'mobile', path: '/reservas', target: 'top' },
    ],
  },
  {
    slug: 'goat',
    origin: 'https://goat-burger-bar-demo.vercel.app',
    settle: 4500,
    prepare: ['button:has-text("Saltar intro")'],
    shots: [
      { id: 'desktop', device: 'desktop', path: '/', target: 'top' },
      // The burger comes apart while this section is pinned: caught fully open, with its labels.
      { id: 'layers', device: 'desktop', path: '/', target: '#capa-a-capa', offset: 600 },
      { id: 'menu', device: 'desktop', path: '/', target: '#carta' },
      { id: 'sharing', device: 'desktop', path: '/', target: '#compartir' },
      { id: 'more', device: 'desktop', path: '/', target: '#mas' },
      // Not the gallery: some of its tiles are still placeholders for photos of the venue.
      { id: 'location', device: 'desktop', path: '/', target: '#ubicacion' },
      { id: 'faq', device: 'desktop', path: '/', target: '#preguntas' },
      { id: 'mobile', device: 'mobile', path: '/', target: 'top' },
      { id: 'mobile-menu', device: 'mobile', path: '/', target: '#carta' },
      { id: 'mobile-nav', device: 'mobile', path: '/', target: 'top', click: 'button:has-text("Abrir menú")', reload: true },
    ],
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function locate(page, target) {
  const loc = page.locator(target).filter({ visible: true }).first();
  return (await loc.count()) ? loc : page.locator(target).first();
}

/** Scrolls like a visitor (wheel on desktop, small steps on touch) so scroll-driven animations play. */
async function scrollToY(page, y, touch) {
  for (let guard = 0; guard < 80; guard++) {
    const current = await page.evaluate(() => window.scrollY);
    const delta = y - current;
    if (Math.abs(delta) < 40) break;
    const step = Math.sign(delta) * Math.min(Math.abs(delta), touch ? 420 : 520);
    if (touch) await page.evaluate((s) => window.scrollBy(0, s), step);
    else await page.mouse.wheel(0, step);
    await sleep(touch ? 140 : 220);
  }
}

async function scrollToTarget(page, target, touch) {
  if (target === 'top') return scrollToY(page, 0, touch);
  const loc = await locate(page, target);
  if (!(await loc.count())) throw new Error(`Target not found: ${target}`);
  // Two passes: smooth-scroll libraries and pinned sections move the target while scrolling.
  for (let pass = 0; pass < 3; pass++) {
    const top = await loc.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const offset = target.startsWith('h2') ? 120 : 0;
    await scrollToY(page, Math.max(0, top - offset), touch);
    await sleep(900);
    const now = await loc.evaluate((el) => el.getBoundingClientRect().top);
    if (Math.abs(now - offset) < 60) break;
  }
}

async function clickAction(page, action) {
  await page.locator(action).filter({ visible: true }).first().click();
  await sleep(1500);
}

async function toWebp(png, outFile, width, cropHeight) {
  let source = png;
  const raw = await sharp(png).metadata();
  if (cropHeight && raw.height > cropHeight) {
    source = await sharp(png).extract({ left: 0, top: 0, width: raw.width, height: cropHeight }).png().toBuffer();
  }
  const meta = await sharp(source).metadata();
  const targetW = Math.min(width, meta.width);
  let img = sharp(source).resize({ width: targetW, withoutEnlargement: true });
  const h = Math.round((meta.height * targetW) / meta.width);
  // WebP is limited to 16383 px per side.
  if (h > 16000) img = sharp(await img.toBuffer()).extract({ left: 0, top: 0, width: targetW, height: 16000 });
  const info = await img.webp({ quality: width <= 1000 ? 74 : 80, effort: 5 }).toFile(outFile);
  return { width: info.width, height: info.height, bytes: info.size };
}

async function main() {
  const only = process.argv[2];
  const onlyShots = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
  const projects = only ? PROJECTS.filter((p) => p.slug === only) : PROJECTS;
  if (!projects.length) throw new Error(`Unknown project "${only}". Options: ${PROJECTS.map((p) => p.slug).join(', ')}`);

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(RAW_DIR, { recursive: true });
  let manifest = { images: {} };
  try {
    manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8'));
  } catch {}

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11', '--hide-scrollbars', '--mute-audio'],
  });

  for (const project of projects) {
    console.log(`\n▸ ${project.slug} (${project.origin})`);
    if (!onlyShots) {
      // Drop images of shots that were removed from the list.
      const keep = new Set(project.shots.map((s) => `${project.slug}-${s.id}`));
      for (const id of Object.keys(manifest.images)) {
        if (id.startsWith(`${project.slug}-`) && !keep.has(id)) {
          await fs.rm(path.join(OUT_DIR, `${id}.webp`), { force: true });
          delete manifest.images[id];
          console.log(`  – removed ${id}.webp`);
        }
      }
    }
    let session = null; // { key, context, page }
    for (const shot of project.shots) {
      if (onlyShots && !onlyShots.has(shot.id)) continue;
      const device = DEVICES[shot.device];
      const key = `${shot.device}|${shot.path}`;
      const touch = Boolean(device.hasTouch);
      if (!session || session.key !== key || shot.reload || shot.fullPage || shot.settle) {
        if (session) await session.context.close();
        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- `resize` is ours, not a browser option
        const { resize, ...contextOptions } = device;
        const context = await browser.newContext({ ...contextOptions, locale: 'es-ES', timezoneId: 'Europe/Madrid', reducedMotion: 'no-preference' });
        const page = await context.newPage();
        await page.goto(project.origin + shot.path, { waitUntil: 'load', timeout: 90_000 });
        if (project.hide) await page.addStyleTag({ content: `${project.hide.join(',')}{display:none!important}` });
        for (const control of project.prepare ?? []) {
          const button = page.locator(control).first();
          await button
            .waitFor({ state: 'visible', timeout: 4000 })
            .then(() => button.click())
            .catch(() => {}); // already gone (the intro ended on its own)
        }
        // Pointer-reactive scenes: park the cursor in the centre, as a visitor would.
        if (project.pointer && !touch) await page.mouse.move(contextOptions.viewport.width / 2, contextOptions.viewport.height / 2);
        await sleep(shot.settle ?? project.settle);
        session = { key, context, page };
      }
      const { page } = session;
      const raw = path.join(RAW_DIR, `${project.slug}-${shot.id}.png`);
      try {
        if (shot.fullPage) {
          // Walk the whole page first so lazy and scroll-revealed content is in place.
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          await scrollToY(page, height, touch);
          await sleep(1200);
          await page.evaluate(() => window.scrollTo(0, 0));
          await sleep(1500);
          await page.screenshot({ path: raw, fullPage: true });
        } else {
          await scrollToTarget(page, shot.target, touch);
          if (shot.offset) {
            await scrollToY(page, (await page.evaluate(() => window.scrollY)) + shot.offset, touch);
            await sleep(900);
          }
          for (const action of [shot.click ?? []].flat()) await clickAction(page, action);
          await sleep(1200);
          await page.screenshot({ path: raw });
        }
        const id = `${project.slug}-${shot.id}`;
        const file = `${id}.webp`;
        const info = await toWebp(raw, path.join(OUT_DIR, file), device.resize, shot.cropHeight);
        manifest.images[id] = {
          src: `/projects/${file}`,
          width: info.width,
          height: info.height,
          device: shot.device === 'page' ? 'desktop' : shot.device,
          fullPage: Boolean(shot.fullPage),
          source: project.origin + shot.path,
          capturedAt: new Date().toISOString().slice(0, 10),
        };
        console.log(`  ✓ ${file}  ${info.width}×${info.height}  ${(info.bytes / 1024).toFixed(0)} KB`);
      } catch (error) {
        console.warn(`  ✗ ${project.slug}-${shot.id}: ${error.message}`);
      }
    }
    if (session) await session.context.close();
  }

  await browser.close();
  manifest.generatedAt = new Date().toISOString();
  manifest.images = Object.fromEntries(Object.entries(manifest.images).sort(([a], [b]) => a.localeCompare(b)));
  await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
  await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`\nManifest: ${path.relative(ROOT, MANIFEST)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
