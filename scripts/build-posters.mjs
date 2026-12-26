#!/usr/bin/env node
/**
 * Renders the static posters of the 3D sculpture (one per view) into
 * `public/assets/sculpture/`. They are shown before WebGL takes over, and are the
 * whole experience on devices without WebGL or with reduced motion.
 *
 *   npm run dev            (in another terminal)
 *   npm run posters        -> uses http://localhost:3000
 *   npm run posters -- http://localhost:3001
 *
 * Renders the development-only route /en/dev/sculpture with the installed Chrome
 * (playwright-core, channel "chrome", GPU flags), on a transparent background.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'sculpture');
const BASE = process.argv[2] ?? 'http://localhost:3000';
const SIZE = 1600;

const VIEWS = {
  threeQuarter: 'three-quarter',
  front: 'front',
  side: 'side',
  top: 'top',
};

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11', '--hide-scrollbars'],
  });
  const context = await browser.newContext({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem('ajk-intro', '1');
    } catch {}
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  for (const [view, name] of Object.entries(VIEWS)) {
    await page.goto(`${BASE}/en/dev/sculpture?view=${view}`, { waitUntil: 'load', timeout: 120_000 });
    await page.waitForSelector('[data-ready="true"]', { timeout: 60_000 });
    await page.addStyleTag({ content: '.wa-float,.cursor,nextjs-portal{display:none!important}' });
    await page.waitForTimeout(800);
    const png = await page.screenshot({ omitBackground: true });
    const file = path.join(OUT_DIR, `${name}.webp`);
    await sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(file);
    const { size } = await fs.stat(file);
    console.log(`${name}.webp  ${SIZE}x${SIZE}  ${(size / 1024).toFixed(0)} KB`);
  }

  await browser.close();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
