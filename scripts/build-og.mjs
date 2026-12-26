#!/usr/bin/env node
/**
 * Renders the Open Graph images (1200x630) into public/og/:
 *   og-en.png, og-es.png            -> every page without its own image
 *   work-<slug>-en.jpg / -es.jpg    -> case studies
 *
 *   npm run dev            (in another terminal)
 *   npm run og             -> uses http://localhost:3000
 *
 * Screenshots the development-only route /[locale]/dev/og with the installed Chrome.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'og');
const BASE = process.argv[2] ?? 'http://localhost:3000';
const LOCALES = ['en', 'es'];

async function projectSlugs() {
  const source = await fs.readFile(path.join(ROOT, 'src', 'data', 'projects.ts'), 'utf8');
  return [...source.matchAll(/^\s{4}slug: '([^']+)'/gm)].map((match) => match[1]);
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const slugs = await projectSlugs();
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await context.addInitScript(() => sessionStorage.setItem('ajk-intro', '1'));
  const page = await context.newPage();

  const jobs = LOCALES.flatMap((locale) => [
    { url: `${BASE}/${locale}/dev/og`, file: `og-${locale}.png` },
    ...slugs.map((slug) => ({ url: `${BASE}/${locale}/dev/og?project=${slug}`, file: `work-${slug}-${locale}.jpg` })),
  ]);

  for (const job of jobs) {
    await page.goto(job.url, { waitUntil: 'load', timeout: 120_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0), null, { timeout: 30_000 });
    await page.waitForTimeout(300);
    const png = await page.locator('#og-card').screenshot();
    const out = path.join(OUT_DIR, job.file);
    if (job.file.endsWith('.png')) await sharp(png).png({ compressionLevel: 9, palette: false }).toFile(out);
    else await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
    const { size } = await fs.stat(out);
    console.log(`${job.file}  ${(size / 1024).toFixed(0)} KB`);
  }
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
