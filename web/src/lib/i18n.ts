export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const dir = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');

/** Numbers: Arabic-Indic digits in Arabic, Latin in English. */
export const num = (n: number, l: Locale) => new Intl.NumberFormat(l === 'ar' ? 'ar-EG' : 'en-EG').format(n);

/** Price in EGP. */
export const money = (n: number, l: Locale) => (l === 'ar' ? `${num(n, l)} ج.م` : `EGP ${num(n, l)}`);

const dict = {
  ar: {
    nav: { shop: 'التسوق', box: 'اعمل صندوقك', story: 'حكايتنا', blog: 'المدونة', help: 'المساعدة' },
    cart: 'السلة', menu: 'القائمة', close: 'اقفل', other: 'EN',
    shopNow: 'تسوّق دلوقتي', buildBox: 'اعمل صندوقك', add: 'أضف للسلة', added: 'اتضافت',
    cod: 'الدفع عند الاستلام', allGov: 'شحن لكل المحافظات',
    heroKicker: 'تمر | عسل | زيت زيتون',
    heroTitle: 'خيرات الواحة، لحد باب بيتك.',
    heroSub: 'بنختار كل تمرة وكل برطمان بنفسنا من أصحابها في سيوة وسيناء، ونوصّلهم لك طازة.',
    scrollHint: 'انزل',
  },
  en: {
    nav: { shop: 'Shop', box: 'Build a box', story: 'Our story', blog: 'Journal', help: 'Help' },
    cart: 'Cart', menu: 'Menu', close: 'Close', other: 'عربي',
    shopNow: 'Shop now', buildBox: 'Build your box', add: 'Add to cart', added: 'Added',
    cod: 'Cash on delivery', allGov: 'Delivery across Egypt',
    heroKicker: 'Dates | Honey | Olive oil',
    heroTitle: 'The oasis harvest, to your door.',
    heroSub: 'We pick every date and every jar ourselves, from the people who grow them in Siwa and Sinai.',
    scrollHint: 'Scroll',
  },
} as const;

export type Dict = (typeof dict)['ar'];
export const t = (l: Locale): Dict => dict[l] as unknown as Dict;
