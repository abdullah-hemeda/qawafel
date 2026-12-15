import raw from '@/data/products.json';
import type { Locale } from './i18n';

export type CategoryId = 'dates' | 'honey' | 'oil';
type T = { ar: string; en: string };

export type Size = { id: string; grams: number; label: T };

export type Product = {
  id: string;
  slug: string;
  category: CategoryId;
  name: T;
  origin: { ar: string | null; en: string | null };
  price: Record<string, number>;
  sizes: Size[];
  image: string; // base name in /public/img
  shade: string; // per-kind colour, used to tell kinds apart where photos are shared
  taste: T; // one-line tasting note
  desc: T;
  best?: boolean;
};

/*
 * TEMPORARY values (agreed with the client on 2026-12-15): prices, sizes, English names,
 * tasting notes and shelf life are placeholders until the client sends the real ones.
 */
const EN_NAMES: Record<string, string> = {
  siwi: 'Saidi dates', ajwa: 'Ajwa Al-Madina', 'sukkari-rutab': 'Sukkari Rutab', mufattal: 'Royal Mufattal', safawi: 'Safawi', saqei: "Saqe'i", medjool: 'Egyptian Medjool',
  barseem: 'Clover honey', mawaleh: 'Citrus blossom honey', nigella: 'Black seed honey', sidr: 'Sidr honey', athl: 'Athl honey', nuts: 'Honey with nuts', comb: 'Honeycomb',
  virgin: 'Virgin olive oil', 'extra-virgin': 'Extra virgin olive oil',
};
const ORIGIN_EN: Record<string, string> = { 'السعودية': 'Saudi Arabia', 'مصر': 'Egypt' };
/** Regional origins are shown as the country only. */
const ORIGIN_AR: Record<string, string> = { 'سيوة': 'مصر', 'سيناء وسيوة': 'مصر' };
/** Display names (the data file keeps the trade names). */
const NAME_AR: Record<string, string> = { siwi: 'التمر الصعيدي' };

const SIZES: Record<CategoryId, Size[]> = {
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

/** EGP per size, same order as SIZES[category]. */
const PRICES: Record<string, number[]> = {
  siwi: [45, 80, 150], ajwa: [175, 340, 650], 'sukkari-rutab': [120, 230, 440], mufattal: [140, 270, 520], safawi: [130, 250, 480], saqei: [125, 240, 460], medjool: [150, 290, 560],
  barseem: [90, 170, 320], mawaleh: [100, 190, 360], nigella: [160, 300, 580], sidr: [280, 540, 1050], athl: [150, 290, 560], nuts: [170, 320, 620], comb: [220, 420, 800],
  virgin: [190, 360], 'extra-virgin': [240, 460],
};

const SHADE: Record<string, string> = {
  siwi: '#B5652A', ajwa: '#3B1E10', 'sukkari-rutab': '#D49A4A', mufattal: '#7A3A18', safawi: '#4E2514', saqei: '#A8662F', medjool: '#8A4A22',
  barseem: '#F0B85A', mawaleh: '#F4A33C', nigella: '#6B3A12', sidr: '#B86A1A', athl: '#9A5A20', nuts: '#C98A3E', comb: '#E8A83A',
  virgin: '#7C8A2E', 'extra-virgin': '#4E6B26',
};

const TASTE: Record<string, T> = {
  siwi: { ar: 'طري ومسكّر، تمر كل يوم', en: 'Soft and sweet, the everyday date' },
  ajwa: { ar: 'غامق وناعم وطعمه هادي', en: 'Dark, smooth and mellow' },
  'sukkari-rutab': { ar: 'بيدوب في البق، سكري زي اسمه', en: 'Melts in the mouth, sweet as its name' },
  mufattal: { ar: 'مفتول ومتماسك، طعمه غني', en: 'Twisted, firm and rich' },
  safawi: { ar: 'طويل وغامق، حلاوته معتدلة', en: 'Long and dark, gently sweet' },
  saqei: { ar: 'نصه ناشف ونصه طري، مقرمش شوية', en: 'Half dry, half soft, a little crunch' },
  medjool: { ar: 'كبير ولحمه كتير، زي الكراميل', en: 'Big, fleshy, like caramel' },
  barseem: { ar: 'خفيف ولونه فاتح، للشاي والفطار', en: 'Light and pale, for tea and breakfast' },
  mawaleh: { ar: 'ريحته زهر برتقال، طعمه منعش', en: 'Orange-blossom scent, bright taste' },
  nigella: { ar: 'غامق وطعمه قوي، فيه مرارة خفيفة', en: 'Dark and bold, with a light bitterness' },
  sidr: { ar: 'تقيل وغني، من أغلى أنواع العسل', en: 'Thick and rich, among the finest honeys' },
  athl: { ar: 'غامق وطعمه عميق، فيه لمسة ملح', en: 'Dark and deep, with a hint of salt' },
  nuts: { ar: 'عسل مع لوز وبندق وعين جمل', en: 'Honey with almonds, hazelnuts and walnuts' },
  comb: { ar: 'العسل في شمعه زي ما طلع من الخلية', en: 'Honey in its comb, straight from the hive' },
  virgin: { ar: 'طعمه هادي، للطبخ اليومي', en: 'Mild, for everyday cooking' },
  'extra-virgin': { ar: 'أخضر وفيه حرقة حلوة، للسلطة والغمس', en: 'Green and peppery, for salads and dipping' },
};

const DESC: Record<CategoryId, T> = {
  dates: {
    ar: 'بنجيبه من النخل على طول ونفرزه حبة حبة. يتاكل كده، أو مع القهوة، أو محشي بالمكسرات.',
    en: 'Straight from the palms and sorted by hand. Eat it as is, with coffee, or stuffed with nuts.',
  },
  honey: {
    ar: 'عسل طبيعي من غير سكر مضاف ولا تسخين. لو جمد في البرد، حط البرطمان في مية دافية.',
    en: 'Natural, with no added sugar and no heating. If it crystallises, stand the jar in warm water.',
  },
  oil: {
    ar: 'معصور على البارد من زيتون مصري. احفظه بعيد عن الشمس والحرارة.',
    en: 'Cold-pressed from Egyptian olives. Keep it away from sunlight and heat.',
  },
};

const BEST = new Set(['medjool', 'ajwa', 'sidr', 'extra-virgin', 'sukkari-rutab', 'barseem']);
const IMAGE: Record<CategoryId, string> = { dates: 'dates', honey: 'honey', oil: 'oil' };

type RawProduct = { id: string; name: string; origin?: string | null };
type RawCategory = { id: CategoryId; name: string; origin?: string; products: RawProduct[] };

export const categories = (raw.categories as RawCategory[]).map((c) => ({
  id: c.id,
  name: { ar: c.name, en: { dates: 'Dates', honey: 'Honey', oil: 'Olive oil' }[c.id] } as T,
}));

export const products: Product[] = (raw.categories as RawCategory[]).flatMap((c) =>
  c.products.map((p) => {
    const sizes = SIZES[c.id];
    return {
      id: p.id,
      slug: `${c.id}-${p.id}`,
      category: c.id,
      name: { ar: NAME_AR[p.id] ?? (c.id === 'honey' && !p.name.startsWith('عسل') && p.id !== 'comb' ? `عسل ${p.name}` : c.id === 'oil' ? `زيت ${p.name}` : p.name), en: EN_NAMES[p.id] ?? p.id },
      origin: (() => { const o = p.origin ? ORIGIN_AR[p.origin] ?? p.origin : null; return { ar: o, en: o ? ORIGIN_EN[o] ?? o : null }; })(),
      price: Object.fromEntries(sizes.map((s, i) => [s.id, PRICES[p.id]?.[i] ?? 0])),
      sizes,
      image: IMAGE[c.id],
      shade: SHADE[p.id] ?? '#9A5127',
      taste: TASTE[p.id] ?? { ar: '', en: '' },
      desc: DESC[c.id],
      best: BEST.has(p.id),
    };
  }),
);

export const bySlug = (slug: string) => products.find((p) => p.slug === slug);
export const inCategory = (c: CategoryId) => products.filter((p) => p.category === c);
export const pick = <V,>(v: { ar: V; en: V }, l: Locale) => v[l];
export const fromPrice = (p: Product) => p.price[p.sizes[0].id];
export const defaultSize = (p: Product) => p.sizes[Math.min(1, p.sizes.length - 1)];

export const CATEGORY_META: Record<CategoryId, { color: string; tint: string; count: T; line: T }> = {
  dates: { color: 'var(--caramel)', tint: '#F6E3CF', count: { ar: '٧ أنواع', en: '7 kinds' }, line: { ar: 'مصري وسعودي', en: 'Egyptian and Saudi' } },
  honey: { color: 'var(--amber)', tint: '#FBEBD3', count: { ar: '٧ أنواع', en: '7 kinds' }, line: { ar: 'من المناحل على طول', en: 'Straight from the apiaries' } },
  oil: { color: 'var(--green)', tint: '#E4EADF', count: { ar: 'نوعين', en: '2 kinds' }, line: { ar: 'معصور على البارد', en: 'Cold-pressed' } },
};

/* ---------- Gift box ---------- */
export const BOX_SIZES = [4, 6, 9] as const;
export type BoxSize = (typeof BOX_SIZES)[number];
/** Discount per box size (temporary). */
export const BOX_OFF: Record<BoxSize, number> = { 4: 0, 6: 0.05, 9: 0.1 };
/** Each slot in a box is one jar of the smallest size. */
export const unitPrice = (slug: string) => {
  const p = bySlug(slug);
  return p ? fromPrice(p) : 0;
};
export const boxPrice = (size: BoxSize, items: Record<string, number>) => {
  const gross = Object.entries(items).reduce((s, [slug, n]) => s + unitPrice(slug) * n, 0);
  const off = Math.round(gross * BOX_OFF[size]);
  return { gross, off, total: gross - off };
};
