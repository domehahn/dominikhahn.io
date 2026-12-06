// Derives web-ready brand assets from the authoritative originals in assets/brand/originals.
// Only lossless operations are applied: transparent-margin trimming, cropping and resizing.
// Colors, shapes and proportions of the supplied logos are never modified.
// Run: pnpm brand:derive  (outputs are committed; CI does not run this script)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = (f) => path.join(root, 'assets/brand/originals', f);
const out = (f) => path.join(root, 'src/assets/brand', f);
const pub = (f) => path.join(root, 'public', f);

await mkdir(path.join(root, 'src/assets/brand'), { recursive: true });

/** Trim fully transparent margins (alpha threshold keeps soft anti-aliased edges). */
async function trimmed(file) {
  return sharp(src(file))
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .png()
    .toBuffer();
}

// Each supplied lockup exists as a light (dark lettering, for light backgrounds) and a dark
// (light lettering, for dark backgrounds) variant with a transparent background.
const lockups = [
  ['dh-wordmark', 'logo-horizontal'], // header
  ['dh-brand-full', 'logo-full'], // footer
  ['dh-brand-stacked', 'logo-stacked'], // about page
  ['dh-next-level-solutions', 'logo-nls'], // reserve
  ['dh-symbol', 'symbol'], // mobile header, favicons
];
const derived = {};
for (const [input, output] of lockups) {
  for (const theme of ['light', 'dark']) {
    const buf = await trimmed(`${input}-${theme}.png`);
    await sharp(buf)
      .png({ compressionLevel: 9 })
      .toFile(out(`${output}-${theme}.png`));
    derived[`${output}-${theme}`] = buf;
    const meta = await sharp(buf).metadata();
    console.log(`${output}-${theme}.png`, `${meta.width}x${meta.height}`);
  }
}
const symbolLight = derived['symbol-light'];

// Favicons / touch icons: light symbol centered on a white tile so it stays legible on any browser chrome.
async function iconTile(size, file, padding = 0.12) {
  const inner = Math.round(size * (1 - padding * 2));
  const resized = await sharp(symbolLight)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } })
    .composite([{ input: resized, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(pub(file));
}
await iconTile(32, 'favicon-32.png', 0.04);
await iconTile(180, 'apple-touch-icon.png');
await iconTile(192, 'icon-192.png');
await iconTile(512, 'icon-512.png');

// Default Open Graph image (1200x630): dark brand surface with the full dark lockup centered.
const ogLogo = await sharp(derived['logo-full-dark']).resize(980, 440, { fit: 'inside' }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#05090F' } })
  .composite([{ input: ogLogo, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(pub('og-default.png'));
console.log('done');
