// Converts brand assets to responsive WebP. The guide and the products are isolated cut-outs (transparent).
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const out = 'public/img'; mkdirSync(out, { recursive: true });
const jobs = [
  ['../assets/padded/product-dates.png', 'dates'], ['../assets/padded/product-honey.png', 'honey'], ['../assets/padded/product-oil.png', 'oil'],
  ...['basket', 'point', 'pour-oil', 'tea', 'full', 'camel', 'three', 'side', 'back', 'q-wave', 'q-think', 'q-taste', 'q-count', 'q-heart', 'q-shh', 'q-dates', 'q-honey', 'q-oil', 'q-taste-honey', 'q-taste-oil'].map((n) => [`../assets/cut/guide-${n}.png`, `guide-${n}`]),
  ['../assets/cut/product-dates.png', 'cut-dates'], ['../assets/cut/product-honey.png', 'cut-honey'], ['../assets/cut/product-oil.png', 'cut-oil'],
];
for (const [src, name] of jobs) {
  for (const w of [480, 960, 1600]) {
    await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(`${out}/${name}-${w}.webp`);
  }
  const m = await sharp(src).metadata();
  console.log(name, m.width, m.height);
}
// Hero guide in two layers (same canvas): the head turns towards the pointer.
for (const n of ['guide-hero-body', 'guide-hero-head']) {
  for (const w of [480, 734]) await sharp(`../assets/cut/${n}.png`).resize({ width: w }).webp({ quality: 84, alphaQuality: 92 }).toFile(`${out}/${n}-${w}.webp`);
}
// Hero camel in two layers: the head follows the pointer.
for (const n of ['camel-body', 'camel-head']) {
  for (const w of [480, 818]) await sharp(`../assets/cut/${n}.png`).resize({ width: w }).webp({ quality: 84, alphaQuality: 92 }).toFile(`${out}/${n}-${w}.webp`);
}
