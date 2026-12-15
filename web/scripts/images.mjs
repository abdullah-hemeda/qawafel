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
    // The guide is the face of the brand: keep him crisp.
    const q = name.startsWith('guide-') ? { quality: 90, alphaQuality: 100, smartSubsample: true, effort: 6 } : { quality: 82, alphaQuality: 90 };
    await sharp(src).resize({ width: w, withoutEnlargement: true, kernel: 'lanczos3' }).webp(q).toFile(`${out}/${name}-${w}.webp`);
  }
  const m = await sharp(src).metadata();
  console.log(name, m.width, m.height);
}
// Hero art: the guide and his camel (cut out, upscaled 2x).
for (const w of [800, 1200, 1526]) await sharp('../assets/cut/hero-duo-shadow.png').resize({ width: w }).webp({ quality: 86, alphaQuality: 92 }).toFile(`${out}/hero-duo-${w}.webp`);
