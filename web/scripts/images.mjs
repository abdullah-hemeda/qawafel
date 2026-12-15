// Converts brand assets to responsive WebP. Guide illustrations use the untouched originals (no padding, no fog).
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const out = 'public/img'; mkdirSync(out, { recursive: true });
const jobs = [
  ['../assets/padded/product-dates.png', 'dates'], ['../assets/padded/product-honey.png', 'honey'], ['../assets/padded/product-oil.png', 'oil'],
  ['../assets/padded/siwa-house.png', 'house'], ['../assets/gen/guide-basket.png', 'guide-basket'], ['../assets/gen/guide-point.png', 'guide-point'],
  ['../assets/gen/guide-pour-oil.png', 'guide-pour-oil'], ['../assets/gen/guide-tea.png', 'guide-tea'],
  ['../assets/gen/hero-guide-camel.png', 'hero'],
  ['../assets/cut/product-dates.png', 'cut-dates'], ['../assets/cut/product-honey.png', 'cut-honey'], ['../assets/cut/product-oil.png', 'cut-oil'],
];
for (const [src, name] of jobs) {
  for (const w of [480, 960, 1600]) {
    await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(`${out}/${name}-${w}.webp`);
  }
  const m = await sharp(src).metadata();
  console.log(name, m.width, m.height);
}
