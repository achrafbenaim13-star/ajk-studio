#!/usr/bin/env node
/**
 * Builds the static brand assets from the same letterforms the site uses
 * (src/lib/glyphs.ts, loaded directly by Node 24's TypeScript support):
 *
 *   public/assets/brand/*.svg    wordmark, lockup and monogram in white, lime and ink
 *   src/app/icon.svg             favicon (vector)
 *   src/app/favicon.ico          16/32/48 px fallback
 *   src/app/apple-icon.png       180 px
 *   public/icons/*.png           web app manifest icons
 *
 *   npm run brand
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { COMPACT, layoutStudio, layoutWordmark, REGULAR } from '../src/lib/glyphs.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BRAND = path.join(ROOT, 'public', 'assets', 'brand');
const ICONS = path.join(ROOT, 'public', 'icons');
const APP = path.join(ROOT, 'src', 'app');

const INK = '#08090B';
const PAPER = '#F5F5F2';
const LIME = '#C6FF3B';

const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${title ? ' role="img"' : ''}>${title ? `<title>${title}</title>` : ''}${body}</svg>\n`;

function wordmark(glyph, line, pad = 0) {
  const wm = layoutWordmark(REGULAR);
  const [lx, ly, lw, lh] = wm.line;
  return {
    width: wm.width + pad * 2,
    height: 100 + pad * 2,
    body: `<g transform="translate(${pad} ${pad})"><path d="${wm.paths.join('')}" fill="${glyph}" fill-rule="evenodd"/><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="${line}"/></g>`,
  };
}

function lockup(glyph, line, pad = 0) {
  const wm = layoutWordmark(REGULAR);
  const cap = 30;
  const gap = 64;
  const studio = layoutStudio(cap, 34);
  const [, ly, , lh] = wm.line;
  const width = wm.width + gap + studio.width;
  return {
    width: width + pad * 2,
    height: 100 + pad * 2,
    body:
      `<g transform="translate(${pad} ${pad})"><path d="${wm.paths.join('')}" fill="${glyph}" fill-rule="evenodd"/>` +
      `<path d="${studio.path}" transform="translate(${wm.width + gap} ${REGULAR.bar - cap / 2})" fill="${glyph}" fill-rule="evenodd"/>` +
      `<rect x="0" y="${ly}" width="${wm.width + gap - 18}" height="${lh}" fill="${line}"/></g>`,
  };
}

function monogram(tile, glyph, line, { size = 240, radius = 48, inner = 196 } = {}) {
  const wm = layoutWordmark(COMPACT, 9, 6);
  const scale = inner / wm.width;
  const ox = (size - wm.width * scale) / 2;
  const oy = (size - 100 * scale) / 2;
  const [lx, ly, lw, lh] = wm.line;
  return {
    width: size,
    height: size,
    body:
      `<rect width="${size}" height="${size}" rx="${radius}" fill="${tile}"/>` +
      `<g transform="translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${wm.paths.join('')}" fill="${glyph}" fill-rule="evenodd"/>` +
      `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="${line}"/></g>`,
  };
}

/** ICO container with PNG-compressed images (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + pngs.length * 16;
  for (const { size, data } of pngs) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const png = (markup, size) => sharp(Buffer.from(markup), { density: 72 * Math.max(1, size / 240) * 4 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

async function write(file, content) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content);
  const { size } = await fs.stat(file);
  console.log(`  ✓ ${path.relative(ROOT, file)}  ${(size / 1024).toFixed(1)} KB`);
}

const variants = {
  white: { glyph: PAPER, line: LIME },
  lime: { glyph: LIME, line: PAPER },
  ink: { glyph: INK, line: LIME },
};

for (const [name, { glyph, line }] of Object.entries(variants)) {
  const w = wordmark(glyph, line, 8);
  await write(path.join(BRAND, `ajk-wordmark-${name}.svg`), svg(w.width, w.height, w.body, 'AJK'));
  const l = lockup(glyph, line, 8);
  await write(path.join(BRAND, `ajk-studio-lockup-${name}.svg`), svg(l.width, l.height, l.body, 'AJK Studio'));
}

const mono = monogram(INK, PAPER, LIME);
const monoLime = monogram(LIME, INK, INK);
await write(path.join(BRAND, 'ajk-monogram.svg'), svg(mono.width, mono.height, mono.body, 'AJK Studio'));
await write(path.join(BRAND, 'ajk-monogram-lime.svg'), svg(monoLime.width, monoLime.height, monoLime.body, 'AJK Studio'));

const iconMarkup = svg(mono.width, mono.height, mono.body);
await write(path.join(APP, 'icon.svg'), iconMarkup);
await write(path.join(APP, 'favicon.ico'), ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(iconMarkup, size) })))));

// Apple touch icon and manifest icons: full-bleed tile (the OS applies its own mask).
const square = monogram(INK, PAPER, LIME, { radius: 0, inner: 176 });
const squareMarkup = svg(square.width, square.height, square.body);
await write(path.join(APP, 'apple-icon.png'), await png(squareMarkup, 180));
await write(path.join(ICONS, 'icon-192.png'), await png(iconMarkup, 192));
await write(path.join(ICONS, 'icon-512.png'), await png(iconMarkup, 512));
const maskable = monogram(INK, PAPER, LIME, { radius: 0, inner: 150 });
await write(path.join(ICONS, 'maskable-512.png'), await png(svg(maskable.width, maskable.height, maskable.body), 512));
