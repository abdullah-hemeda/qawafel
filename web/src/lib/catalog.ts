import raw from '@/data/products.json';
import type { Locale } from './i18n';

export type CategoryId = 'dates' | 'honey' | 'oil';

export type Size = { id: string; grams: number; label: { ar: string; en: string } };

export type Product = {
  id: string;
  slug: string;
  category: CategoryId;
  name: { ar: string; en: string };
  origin: { ar: string | null; en: string | null };
  price: Record<string, number | null>; // per size id; null = waiting for client
  sizes: Size[];
  image: string; // base name in /public/img
};

/**
 * DRAFT values — the client hasn't sent these yet (see DIRECTION.md).
 * English names and size options are placeholders to be confirmed.
 */
const EN_NAMES: Record<string, string> = {
  siwi: 'Siwi dates', ajwa: 'Ajwa Al-Madina', 'sukkari-rutab': 'Sukkari Rutab', mufattal: 'Royal Mufattal', safawi: 'Safawi', saqei: "Saqe'i", medjool: 'Egyptian Medjool',
  barseem: 'Clover honey', mawaleh: 'Citrus honey', nigella: 'Black seed honey', sidr: 'Sidr honey', athl: 'Athl honey', nuts: 'Honey with nuts', comb: 'Honeycomb',
  virgin: 'Virgin olive oil', 'extra-virgin': 'Extra virgin olive oil',
};
const ORIGIN_EN: Record<string, string> = { 'سيوة': 'Siwa', 'السعودية': 'Saudi Arabia', 'مصر': 'Egypt', 'سيناء وسيوة': 'Sinai & Siwa' };

const DRAFT_SIZES: Record<CategoryId, Size[]> = {
  dates: [
    { id: '250', grams: 250, label: { ar: '٢٥٠ جم', en: '250 g' } },
    { id: '500', grams: 500, label: { ar: '٥٠٠ جم', en: '500 g' } },
    { id: '1000', grams: 1000, label: { ar: '١ كجم', en: '1 kg' } },
  ],
  honey: [
    { id: '250', grams: 250, label: { ar: '٢٥٠ جم', en: '250 g' } },
    { id: '500', grams: 500, label: { ar: '٥٠٠ جم', en: '500 g' } },
    { id: '1000', grams: 1000, label: { ar: '١ كجم', en: '1 kg' } },
  ],
  oil: [
    { id: '500', grams: 500, label: { ar: '٥٠٠ مل', en: '500 ml' } },
    { id: '1000', grams: 1000, label: { ar: '١ لتر', en: '1 L' } },
  ],
};

const IMAGE: Record<CategoryId, string> = { dates: 'dates', honey: 'honey', oil: 'oil' };

type RawProduct = { id: string; name: string; origin?: string | null };
type RawCategory = { id: CategoryId; name: string; origin?: string; products: RawProduct[] };

export const categories = (raw.categories as RawCategory[]).map((c) => ({
  id: c.id,
  name: { ar: c.name, en: { dates: 'Dates', honey: 'Honey', oil: 'Olive oil' }[c.id] },
}));

export const products: Product[] = (raw.categories as RawCategory[]).flatMap((c) =>
  c.products.map((p) => {
    const sizes = DRAFT_SIZES[c.id];
    return {
      id: p.id,
      slug: `${c.id}-${p.id}`,
      category: c.id,
      name: { ar: c.id === 'honey' && !p.name.startsWith('عسل') && p.id !== 'comb' ? `عسل ${p.name}` : c.id === 'oil' ? `زيت ${p.name}` : p.name, en: EN_NAMES[p.id] ?? p.id },
      origin: { ar: p.origin ?? null, en: p.origin ? ORIGIN_EN[p.origin] ?? p.origin : null },
      price: Object.fromEntries(sizes.map((s) => [s.id, null])),
      sizes,
      image: IMAGE[c.id],
    };
  }),
);

export const bySlug = (slug: string) => products.find((p) => p.slug === slug);
export const inCategory = (c: CategoryId) => products.filter((p) => p.category === c);
export const pick = <T,>(v: { ar: T; en: T }, l: Locale) => v[l];

export const CATEGORY_META: Record<CategoryId, { color: string; tint: string; count: { ar: string; en: string } }> = {
  dates: { color: 'var(--caramel)', tint: '#F6E3CF', count: { ar: '٧ أنواع | سيوة والمدينة', en: '7 kinds · Siwa & Madina' } },
  honey: { color: 'var(--amber)', tint: '#FBEBD3', count: { ar: '٧ أنواع', en: '7 kinds' } },
  oil: { color: 'var(--green)', tint: '#E4EADF', count: { ar: '٢ نوع | سيناء وسيوة', en: '2 kinds · Sinai & Siwa' } },
};
