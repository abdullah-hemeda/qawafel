import type { Locale } from './i18n';

export type Post = {
  slug: string;
  cat: { ar: string; en: string };
  title: { ar: string; en: string };
  excerpt: { ar: string; en: string };
  image: string;
  minutes: number;
  toc: { ar: string[]; en: string[] };
};

/** Article bodies are pending (to be written with the client). Titles/structure are the agreed plan. */
export const posts: Post[] = [
  {
    slug: 'real-vs-fake-honey', image: 'honey', minutes: 7,
    cat: { ar: 'العسل', en: 'Honey' },
    title: { ar: 'إزاي تفرّق بين العسل الطبيعي والمغشوش', en: 'How to tell real honey from fake' },
    excerpt: { ar: 'اختبارات بسيطة تعملها في البيت، وإيه اللي ينفع منها وإيه اللي خرافة.', en: 'Simple home tests — which ones work and which are myths.' },
    toc: { ar: ['ليه الموضوع محيّر؟', 'اختبار المية', 'اختبار الإبهام', 'اللي مينفعش تصدقه', 'الخلاصة'], en: ['Why it is confusing', 'The water test', 'The thumb test', 'Myths', 'Summary'] },
  },
  {
    slug: 'saudi-dates-guide', image: 'dates', minutes: 5,
    cat: { ar: 'التمر', en: 'Dates' },
    title: { ar: 'أنواع التمر السعودي وإمتى تاكل كل نوع', en: 'Saudi dates and when to eat each' },
    excerpt: { ar: 'عجوة، سكري، صفاوي، صقعي، مفتل. الفرق في الطعم والقوام.', en: 'Ajwa, Sukkari, Safawi, Saqei, Mufattal — taste and texture.' },
    toc: { ar: ['العجوة', 'السكري', 'الصفاوي', 'الصقعي', 'المفتل'], en: ['Ajwa', 'Sukkari', 'Safawi', 'Saqei', 'Mufattal'] },
  },
  {
    slug: 'virgin-vs-extra-virgin', image: 'oil', minutes: 4,
    cat: { ar: 'الزيت', en: 'Olive oil' },
    title: { ar: 'زيت بكر ولا بكر ممتاز؟ الفرق ببساطة', en: 'Virgin or extra virgin? Simply explained' },
    excerpt: { ar: 'الفرق في العصر والطعم والاستخدام في المطبخ.', en: 'Pressing, taste and how to cook with each.' },
    toc: { ar: ['العصرة', 'الطعم', 'في المطبخ'], en: ['Pressing', 'Taste', 'In the kitchen'] },
  },
  {
    slug: 'a-day-in-siwa', image: 'house', minutes: 6,
    cat: { ar: 'حكايات سيوة', en: 'Siwa stories' },
    title: { ar: 'يوم في سيوة: من النخلة للعلبة', en: 'A day in Siwa: from palm to box' },
    excerpt: { ar: 'بيوت الكرشيف، والنخل، وإزاي الحصاد بيتم.', en: 'Kershef houses, palms and the harvest.' },
    toc: { ar: ['الصبح في الواحة', 'الحصاد', 'الفرز'], en: ['Morning in the oasis', 'Harvest', 'Sorting'] },
  },
  {
    slug: 'bedouin-tea-with-dates', image: 'guide-tea', minutes: 3,
    cat: { ar: 'وصفات', en: 'Recipes' },
    title: { ar: 'شاي بالتمر: طريقة البدو', en: 'Bedouin tea with dates' },
    excerpt: { ar: 'وصفة بسيطة من القعدة البدوي.', en: 'A simple recipe from the Bedouin majlis.' },
    toc: { ar: ['المكونات', 'الطريقة'], en: ['Ingredients', 'Method'] },
  },
  {
    slug: 'storing-dates', image: 'dates', minutes: 4,
    cat: { ar: 'التمر', en: 'Dates' },
    title: { ar: 'إزاي تحفظ التمر طول السنة', en: 'How to keep dates all year' },
    excerpt: { ar: 'التلاجة ولا الفريزر؟ وإمتى التمر يبوظ.', en: 'Fridge or freezer — and when dates go off.' },
    toc: { ar: ['في الدولاب', 'في التلاجة', 'في الفريزر'], en: ['Pantry', 'Fridge', 'Freezer'] },
  },
];

export const postBySlug = (s: string) => posts.find((p) => p.slug === s);
export const pickL = <T,>(v: { ar: T; en: T }, l: Locale) => v[l];
