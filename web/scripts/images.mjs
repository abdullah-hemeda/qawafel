// Converts brand assets to responsive WebP. Padded images keep their sand margin (see DIRECTION.md: image rule).
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const out = 'public/img'; mkdirSync(out, { recursive: true });
const jobs = [
  ['../assets/padded/product-dates.png', 'dates'], ['../assets/padded/product-honey.png', 'honey'], ['../assets/padded/product-oil.png', 'oil'],
  ['../assets/padded/siwa-house.png', 'house'], ['../assets/padded/guide-basket.png', 'guide-basket'], ['../assets/padded/guide-point.png', 'guide-point'],
  ['../assets/padded/guide-pour-oil.png', 'guide-pour-oil'], ['../assets/padded/guide-tea.png', 'guide-tea'],
  ['../assets/gen/hero-guide-camel.png', 'hero'],
];
for (const [src, name] of jobs) {
  for (const w of [480, 960, 1600]) {
    await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${out}/${name}-${w}.webp`);
  }
  const m = await sharp(src).metadata();
  console.log(name, m.width, m.height);
}
