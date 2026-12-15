'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { bySlug, CATEGORY_META, categories, fromPrice, type CategoryId } from '@/lib/catalog';
import { money, type Locale } from '@/lib/i18n';
import { flyToCart, reduced } from '../motion/Motion';
import { Photo } from '../ui';

type L = { ar: string; en: string };
type Q = { id: string; q: L; options: { id: string; label: L }[] };

/* TEMPORARY taste profiles, written from the tasting notes; the client can tune them. */
const QUESTIONS: Record<CategoryId, Q[]> = {
  dates: [
    { id: 'tex', q: { ar: 'بتحب التمرة تبقى…', en: 'You like your date…' }, options: [
      { id: 'soft', label: { ar: 'طرية وبتدوب', en: 'Soft, melting' } },
      { id: 'firm', label: { ar: 'متماسكة وليها قوام', en: 'Firm and chewy' } },
      { id: 'dry', label: { ar: 'ناشفة شوية ومقرمشة', en: 'Drier, a little crunch' } },
    ] },
    { id: 'sweet', q: { ar: 'والحلاوة؟', en: 'And the sweetness?' }, options: [
      { id: 'light', label: { ar: 'خفيفة', en: 'Light' } },
      { id: 'mid', label: { ar: 'معتدلة', en: 'Medium' } },
      { id: 'high', label: { ar: 'عالية زي الكراميل', en: 'Rich, like caramel' } },
    ] },
  ],
  honey: [
    { id: 'taste', q: { ar: 'بتحب طعم العسل…', en: 'You like honey that is…' }, options: [
      { id: 'light', label: { ar: 'خفيف وفاتح', en: 'Light and mild' } },
      { id: 'bold', label: { ar: 'قوي وغامق', en: 'Bold and dark' } },
    ] },
    { id: 'use', q: { ar: 'هتاكله إزاي؟', en: 'How will you have it?' }, options: [
      { id: 'daily', label: { ar: 'مع الفطار والشاي', en: 'Breakfast and tea' } },
      { id: 'spoon', label: { ar: 'معلقة الصبح على الريق', en: 'A spoon every morning' } },
      { id: 'gift', label: { ar: 'هدية لحد غالي', en: 'As a gift' } },
    ] },
  ],
  oil: [
    { id: 'use', q: { ar: 'هتستخدمه في…', en: 'You will use it for…' }, options: [
      { id: 'raw', label: { ar: 'السلطة والغمس', en: 'Salads and dipping' } },
      { id: 'cook', label: { ar: 'الطبخ اليومي', en: 'Everyday cooking' } },
    ] },
    { id: 'taste', q: { ar: 'والطعم؟', en: 'And the taste?' }, options: [
      { id: 'bold', label: { ar: 'أخضر وفيه حرقة', en: 'Green and peppery' } },
      { id: 'mild', label: { ar: 'هادي', en: 'Mild' } },
    ] },
  ],
};

const PROFILES: Record<CategoryId, [string, Record<string, string[]>][]> = {
  dates: [
    ['dates-sukkari-rutab', { tex: ['soft'], sweet: ['high'] }],
    ['dates-medjool', { tex: ['firm', 'soft'], sweet: ['high'] }],
    ['dates-siwi', { tex: ['soft'], sweet: ['mid'] }],
    ['dates-ajwa', { tex: ['soft'], sweet: ['light'] }],
    ['dates-mufattal', { tex: ['firm'], sweet: ['mid'] }],
    ['dates-safawi', { tex: ['firm'], sweet: ['light', 'mid'] }],
    ['dates-saqei', { tex: ['dry'], sweet: ['light', 'mid'] }],
  ],
  honey: [
    ['honey-barseem', { taste: ['light'], use: ['daily'] }],
    ['honey-mawaleh', { taste: ['light'], use: ['daily', 'gift'] }],
    ['honey-nigella', { taste: ['bold'], use: ['spoon'] }],
    ['honey-sidr', { taste: ['bold'], use: ['gift', 'spoon'] }],
    ['honey-athl', { taste: ['bold'], use: ['daily'] }],
    ['honey-nuts', { taste: ['light'], use: ['gift', 'spoon'] }],
    ['honey-comb', { taste: ['light', 'bold'], use: ['gift'] }],
  ],
  oil: [
    ['oil-extra-virgin', { use: ['raw'], taste: ['bold'] }],
    ['oil-virgin', { use: ['cook'], taste: ['mild'] }],
  ],
};

function match(cat: CategoryId, answers: Record<string, string>) {
  const qs = QUESTIONS[cat];
  const scored = PROFILES[cat].map(([slug, prof], order) => {
    const score = qs.reduce((n, q, qi) => n + (prof[q.id]?.includes(answers[q.id]) ? (qi === 0 ? 2 : 1) : 0), 0);
    return { slug, score, order };
  });
  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return scored.map((x) => x.slug);
}

/** "What suits you": two quick questions per kind, the best match updates live. */
export function TasteFinder({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const [cat, setCat] = useState<CategoryId>('dates');
  const [answers, setAnswers] = useState<Record<CategoryId, Record<string, string>>>({
    dates: { tex: 'soft', sweet: 'high' },
    honey: { taste: 'light', use: 'daily' },
    oil: { use: 'raw', taste: 'bold' },
  });
  const ranked = useMemo(() => match(cat, answers[cat]), [cat, answers]);
  const p = bySlug(ranked[0])!;
  const also = ranked.slice(1, 3).map((s) => bySlug(s)!);
  const { add } = useCart();
  const card = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = card.current;
    if (!el || reduced()) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      gsap.fromTo(q('.tf__name, .tf__taste, .tf__price'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: 'expo.out' });
      gsap.fromTo(q('.tf__img'), { scale: 0.85, rotate: -6, opacity: 0.4 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.9, ease: 'expo.out' });
    }, el);
    return () => ctx.revert();
  }, [p.slug]);

  const meta = CATEGORY_META[cat];
  return (
    <div className="tf" style={{ ['--tint' as string]: meta.tint, ['--dot' as string]: meta.color }}>
      <div className="tf__ask">
        <div className="seg" role="tablist" aria-label={ar ? 'النوع' : 'Kind'}>
          {categories.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={`seg__btn ${cat === c.id ? 'is-on' : ''}`} onClick={() => setCat(c.id)}>
              <span className="seg__dot" style={{ background: CATEGORY_META[c.id].color }} />{c.name[locale]}
            </button>
          ))}
        </div>
        {QUESTIONS[cat].map((q) => (
          <fieldset key={`${cat}-${q.id}`} className="tf__q">
            <legend>{q.q[locale]}</legend>
            <div className="tf__opts">
              {q.options.map((o) => {
                const on = answers[cat][q.id] === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    className={`tf__opt ${on ? 'is-on' : ''}`}
                    aria-pressed={on}
                    onClick={() => setAnswers((a) => ({ ...a, [cat]: { ...a[cat], [q.id]: o.id } }))}
                  >
                    {o.label[locale]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="tf__card" ref={card} aria-live="polite">
        <p className="tf__label">{ar ? 'أنسب حاجة ليك' : 'Your best match'}</p>
        <Photo name={`cut-${cat}`} alt="" className="tf__img" sizes="(max-width: 860px) 70vw, 360px" />
        <h3 className="tf__name">{p.name[locale]}</h3>
        <p className="tf__taste">{p.taste[locale]}</p>
        <p className="tf__price">{ar ? `يبدأ من ${money(fromPrice(p), locale)}` : `From ${money(fromPrice(p), locale)}`}</p>
        <div className="tf__actions">
          <button className="btn btn--primary" onClick={(e) => { flyToCart(e.currentTarget.closest('.tf__card')?.querySelector('.tf__img')); add(p.slug, p.sizes[0].id); }}>
            {ar ? 'أضف للسلة' : 'Add to cart'}
          </button>
          <Link href={`/${locale}/shop/${p.slug}`} className="btn btn--secondary">{ar ? 'التفاصيل' : 'Details'}</Link>
        </div>
        {also.length > 0 && (
          <p className="tf__also caption">
            {ar ? 'ممكن يعجبك كمان: ' : 'You may also like: '}
            {also.map((x, i) => (
              <span key={x.slug}>{i > 0 && (ar ? ' و' : ' and ')}<Link className="link" href={`/${locale}/shop/${x.slug}`}>{x.name[locale]}</Link></span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
