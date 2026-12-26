// Converts brand assets to responsive WebP. The guide and the products are isolated cut-outs (transparent).
import sharp from 'sharp';
import { existsSync, mkdirSync } from 'node:fs';
const out = 'public/img'; mkdirSync(out, { recursive: true });
const jobs = [
  ['../assets/padded/product-dates.png', 'dates'], ['../assets/padded/product-honey.png', 'honey'], ['../assets/padded/product-oil.png', 'oil'],
  // The guide, straight from the character sheet (cut out, upscaled, made a little taller), his faces, and the farm scenes.
  ...['main', 'walk', 'present', 'cross', 'phone', 'sit', 'camel', 'back'].map((n) => [`../assets/sheet/final/g-${n}.png`, `g-${n}`]),
  ...['smile', 'laugh', 'think', 'wow', 'wink', 'serious', 'calm', 'talk'].map((n) => [`../assets/sheet/final/h-${n}.png`, `h-${n}`]),
  ...['palms', 'olives', 'bees', 'souq'].map((n) => [`../assets/sheet/final/p-${n}.png`, `p-${n}`]),
  ['../assets/cut/product-dates.png', 'cut-dates'], ['../assets/cut/product-honey.png', 'cut-honey'], ['../assets/cut/product-oil.png', 'cut-oil'],
];
for (const [src, name] of jobs) {
  if (!existsSync(src)) { console.log('missing', src); continue; }
  for (const w of [480, 960, 1600]) {
    // The guide is the face of the brand: keep him crisp.
    const q = /^(guide|g|h|p)-/.test(name) ? { quality: 90, alphaQuality: 100, smartSubsample: true, effort: 6 } : { quality: 82, alphaQuality: 90 };
    await sharp(src).resize({ width: w, withoutEnlargement: true, kernel: 'lanczos3' }).webp(q).toFile(`${out}/${name}-${w}.webp`);
  }
  const m = await sharp(src).metadata();
  console.log(name, m.width, m.height);
}
