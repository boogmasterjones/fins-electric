// Runs before every build. Caps oversized photos, creates WebP siblings, and makes the touch icon.
import { readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import sharp from 'sharp';

sharp.cache(false); // Windows: a cached handle keeps the file locked while it is rewritten.

const PUBLIC = join(process.cwd(), 'public');
const IMAGES = join(PUBLIC, 'images');
const MAX_EDGE = 1600;

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

let converted = 0;
let resized = 0;
for (const file of walk(IMAGES)) {
  const ext = extname(file).toLowerCase();
  if (!['.jpg', '.jpeg', '.png'].includes(ext)) continue;

  try {
    const meta = await sharp(file).metadata();
    const longest = Math.max(meta.width ?? 0, meta.height ?? 0);
    if (longest > MAX_EDGE) {
      const buffer = await sharp(file).resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true }).toBuffer();
      writeFileSync(file, buffer);
      resized++;
    }

    const webp = file.slice(0, -ext.length) + '.webp';
    const stale = !existsSync(webp) || statSync(webp).mtimeMs < statSync(file).mtimeMs;
    if (stale) {
      await sharp(file).webp({ quality: 80, effort: 5 }).toFile(webp);
      converted++;
    }

    // An 800 px copy for the srcset (SITE_RULES 4.9), so phones never fetch the full-size file.
    const small = file.slice(0, -ext.length) + '-800w.webp';
    if (Math.min(meta.width ?? 0, MAX_EDGE) > 800 && (!existsSync(small) || statSync(small).mtimeMs < statSync(file).mtimeMs)) {
      await sharp(file).resize({ width: 800 }).webp({ quality: 78, effort: 5 }).toFile(small);
      converted++;
    }
    // A 400 px copy for small frames (cards, the hero's proof stack, phone galleries).
    const tiny = file.slice(0, -ext.length) + '-400w.webp';
    if (Math.min(meta.width ?? 0, MAX_EDGE) > 400 && (!existsSync(tiny) || statSync(tiny).mtimeMs < statSync(file).mtimeMs)) {
      await sharp(file).resize({ width: 400 }).webp({ quality: 76, effort: 5 }).toFile(tiny);
      converted++;
    }
  } catch (error) {
    // A damaged or mislabelled file is served as-is rather than failing the whole build.
    console.warn(`images: skipped ${file.slice(PUBLIC.length)} (${error.message.split('\n')[0]})`);
  }
}

const favicon = ['favicon.svg', 'favicon.png', 'images/favicon.svg', 'images/favicon.png'].map((f) => join(PUBLIC, f)).find((f) => existsSync(f));
const touchIcon = join(PUBLIC, 'apple-touch-icon.png');
if (favicon && (!existsSync(touchIcon) || statSync(touchIcon).mtimeMs < statSync(favicon).mtimeMs)) {
  const siteData = JSON.parse((await import('node:fs')).readFileSync(join(process.cwd(), 'data/site.json'), 'utf8'));
  const background = siteData.brand?.colors?.primary ?? '#000000';
  await sharp(favicon, favicon.endsWith('.svg') ? { density: 300 } : {})
    .resize(150, 150, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 15, bottom: 15, left: 15, right: 15, background })
    .flatten({ background })
    .png()
    .toFile(touchIcon);
  console.log('images: generated apple-touch-icon.png');
}

console.log(`images: ${converted} webp written, ${resized} resized`);
