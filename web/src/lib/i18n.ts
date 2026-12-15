export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const dir = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');

/** Numbers: Arabic-Indic digits in Arabic, Latin in English. */
export const num = (n: number, l: Locale) => new Intl.NumberFormat(l === 'ar' ? 'ar-EG' : 'en-EG').format(n);

/** Price in EGP. `null` means the client hasn't sent the price yet. */
export const money = (n: number | null, l: Locale) =>
  n == null ? (l === 'ar' ? '— ج.م' : 'EGP —') : l === 'ar' ? `${num(n, l)} ج.م` : `EGP ${num(n, l)}`;

const dict = {
  ar: {
    nav: { dates: 'التمر', honey: 'العسل', oil: 'الزيت', gifts: 'الهدايا', siwa: 'من سيوة', blog: 'المدونة' },
    cart: 'السلة', menu: 'القائمة', close: 'اقفل', other: 'EN',
    shopNow: 'تسوّق دلوقتي', buildBox: 'اعمل صندوقك', add: 'أضف للسلة', added: 'اتضافت',
    cod: 'الدفع عند الاستلام', allGov: 'شحن لكل المحافظات',
    heroKicker: 'تمر | عسل | زيت',
    heroTitle: 'خيرات الواحة،\nلحد باب بيتك.',
    heroSub: 'بنختار كل تمرة وكل برطمان بنفسنا من أصحابها في سيوة وسيناء، ونوصّلهم لك طازة.',
    scrollHint: 'انزل، والدليل هيفرّجك',
  },
  en: {
    nav: { dates: 'Dates', honey: 'Honey', oil: 'Olive oil', gifts: 'Gifts', siwa: 'From Siwa', blog: 'Journal' },
    cart: 'Cart', menu: 'Menu', close: 'Close', other: 'عربي',
    shopNow: 'Shop now', buildBox: 'Build your box', add: 'Add to cart', added: 'Added',
    cod: 'Cash on delivery', allGov: 'Delivery across Egypt',
    heroKicker: 'Dates | Honey | Olive oil',
    heroTitle: 'The oasis harvest,\nto your door.',
    heroSub: 'We pick every date and every jar ourselves, from the people who grow them in Siwa and Sinai.',
    scrollHint: 'Scroll — the guide will show you',
  },
} as const;

export type Dict = (typeof dict)['ar'];
export const t = (l: Locale): Dict => dict[l] as unknown as Dict;
