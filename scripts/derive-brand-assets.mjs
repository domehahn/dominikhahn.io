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

// Horizontal lockups (used in header and footer)
for (const [input, output] of [
  ['horizontal-name-light.png', 'logo-horizontal-light.png'],
  ['horizontal-name-dark.png', 'logo-horizontal-dark.png'],
  ['horizontal-full-light.png', 'logo-full-light.png'],
  ['horizontal-full-dark.png', 'logo-full-dark.png'],
  ['stacked-name-slogan-light.png', 'logo-stacked-light.png'],
]) {
  const buf = await trimmed(input);
  await sharp(buf).png({ compressionLevel: 9 }).toFile(out(output));
  const meta = await sharp(buf).metadata();
  console.log(output, `${meta.width}x${meta.height}`);
}

// Symbol (DH monogram + orbit) cropped from the horizontal lockups: everything left of the divider bar.
async function cropSymbol(input, output, fraction) {
  const buf = await trimmed(input);
  const meta = await sharp(buf).metadata();
  const width = Math.round(meta.width * fraction);
  const symbol = await sharp(buf)
    .extract({ left: 0, top: 0, width, height: meta.height })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .png()
    .toBuffer();
  await sharp(symbol).png({ compressionLevel: 9 }).toFile(out(output));
  const m = await sharp(symbol).metadata();
  console.log(output, `${m.width}x${m.height}`);
  return symbol;
}

const symbolLight = await cropSymbol('horizontal-full-light.png', 'symbol-light.png', 0.305);
await cropSymbol('horizontal-full-dark.png', 'symbol-dark.png', 0.3);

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
const ogLogo = await sharp(await trimmed('horizontal-full-dark.png'))
  .resize(980, 440, { fit: 'inside' })
  .toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#05090F' } })
  .composite([{ input: ogLogo, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(pub('og-default.png'));
console.log('done');
