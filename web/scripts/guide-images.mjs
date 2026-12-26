// Responsive WebP for the guide (from the character sheet), his faces and the farm scenes.
import sharp from 'sharp';
import { existsSync, readdirSync } from 'node:fs';
const src = '../assets/sheet/final';
const only = process.argv.slice(2);
for (const f of readdirSync(src).filter((f) => f.endsWith('.png'))) {
  const name = f.replace('.png', '');
  if (only.length && !only.includes(name)) continue;
  for (const w of [480, 960, 1600]) {
    await sharp(`${src}/${f}`).resize({ width: w, withoutEnlargement: true, kernel: 'lanczos3' }).webp({ quality: 90, alphaQuality: 100, smartSubsample: true, effort: 5 }).toFile(`public/img/${name}-${w}.webp`);
  }
  const m = await sharp(`${src}/${f}`).metadata();
  console.log(`'${name}': [${m.width}, ${m.height}]`, existsSync(`public/img/${name}-960.webp`));
}
