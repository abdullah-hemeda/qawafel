'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { bySlug, CATEGORY_META, categories, fromPrice, type CategoryId } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';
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

/** "What suits you": a short quiz, one question per step. The pick shows only after the last answer. */
export function TasteFinder({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const [cat, setCat] = useState<CategoryId | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0); // 0 = kind, 1..n = questions, n+1 = result
  const { add } = useCart();
  const body = useRef<HTMLDivElement>(null);
  const dir = useRef(1);
  const first = useRef(true);

  const qs = cat ? QUESTIONS[cat] : [];
  const total = 1 + (cat ? qs.length : 2);
  const done = cat !== null && step > qs.length;
  const ranked = useMemo(() => (done && cat ? match(cat, answers) : []), [done, cat, answers]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = body.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el.children, { x: (ar ? -40 : 40) * dir.current, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
      if (el.querySelector('.tq__res-img')) gsap.fromTo('.tq__res-img', { scale: 0.7, rotate: -8 }, { scale: 1, rotate: 0, duration: 1, ease: 'back.out(1.6)' });
    }, el);
    return () => ctx.revert();
  }, [step, ar]);

  const go = (n: number) => { dir.current = n > step ? 1 : -1; setStep(n); };
  const pickCat = (c: CategoryId) => { setCat(c); setAnswers({}); setTimeout(() => go(1), 220); };
  const answer = (qid: string, oid: string) => { setAnswers((a) => ({ ...a, [qid]: oid })); setTimeout(() => go(step + 1), 220); };
  const restart = () => { dir.current = -1; setStep(0); setCat(null); setAnswers({}); };

  const meta = cat ? CATEGORY_META[cat] : null;
  const p = done ? bySlug(ranked[0])! : null;
  const also = done ? ranked.slice(1, 3).map((s) => bySlug(s)!) : [];
  const letters = ar ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

  return (
    <div className="tq" style={{ ['--tint' as string]: meta?.tint ?? 'var(--white)', ['--dot' as string]: meta?.color ?? 'var(--rust)' }}>
      <div className="tq__top">
        <button type="button" className="tq__back" onClick={() => (done ? restart() : go(step - 1))} disabled={step === 0} aria-label={ar ? 'رجوع' : 'Back'}>
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden style={{ transform: ar ? undefined : 'scaleX(-1)' }}><path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <ol className="tq__steps" aria-label={ar ? 'الخطوات' : 'Steps'}>
          {Array.from({ length: total }, (_, i) => (
            <li key={i} className={i < step || done ? 'is-done' : i === step ? 'is-on' : ''}><span /></li>
          ))}
        </ol>
        <span className="tq__count caption">
          {done ? (ar ? 'النتيجة' : 'Your pick') : ar ? `خطوة ${num(step + 1, locale)} من ${num(total, locale)}` : `Step ${step + 1} of ${total}`}
        </span>
      </div>

      <div className="tq__body" ref={body} aria-live="polite">
        {step === 0 && (
          <>
            <h3 className="tq__q">{ar ? 'تحب نبدأ بإيه؟' : 'What are you after?'}</h3>
            <div className="tq__opts tq__opts--kind">
              {categories.map((c) => (
                <button key={c.id} type="button" className={`tq__kind ${cat === c.id ? 'is-on' : ''}`} style={{ ['--k' as string]: CATEGORY_META[c.id].tint }} onClick={() => pickCat(c.id)}>
                  <Photo name={`cut-${c.id}`} alt="" sizes="200px" />
                  <strong>{c.name[locale]}</strong>
                </button>
              ))}
            </div>
          </>
        )}

        {cat && step >= 1 && step <= qs.length && (() => {
          const q = qs[step - 1];
          return (
            <>
              <h3 className="tq__q">{q.q[locale]}</h3>
              <div className="tq__opts">
                {q.options.map((o, i) => (
                  <button key={o.id} type="button" className={`tq__opt ${answers[q.id] === o.id ? 'is-on' : ''}`} aria-pressed={answers[q.id] === o.id} onClick={() => answer(q.id, o.id)}>
                    <span className="tq__letter">{letters[i]}</span>
                    <span>{o.label[locale]}</span>
                  </button>
                ))}
              </div>
            </>
          );
        })()}

        {done && p && cat && (
          <div className="tq__res">
            <Photo name={`cut-${cat}`} alt="" className="tq__res-img" sizes="(max-width: 860px) 60vw, 320px" />
            <div className="tq__res-copy">
              <p className="tq__label">{ar ? 'أنسب حاجة ليك' : 'Your best match'}</p>
              <h3 className="tq__name">{p.name[locale]}</h3>
              <p className="tq__taste">{p.taste[locale]}</p>
              <p className="tq__price">{ar ? `يبدأ من ${money(fromPrice(p), locale)}` : `From ${money(fromPrice(p), locale)}`}</p>
              <div className="tq__actions">
                <button className="btn btn--primary" onClick={(e) => { flyToCart(e.currentTarget.closest('.tq__res')?.querySelector('.tq__res-img')); add(p.slug, p.sizes[0].id); }}>
                  {ar ? 'أضف للسلة' : 'Add to cart'}
                </button>
                <Link href={`/${locale}/shop/${p.slug}`} className="btn btn--secondary">{ar ? 'التفاصيل' : 'Details'}</Link>
                <button type="button" className="btn btn--ghost" onClick={restart}>{ar ? 'جرّب تاني' : 'Start over'}</button>
              </div>
              {also.length > 0 && (
                <p className="tq__also caption">
                  {ar ? 'ممكن يعجبك كمان: ' : 'You may also like: '}
                  {also.map((x, i) => (
                    <span key={x.slug}>{i > 0 && (ar ? ' و' : ' and ')}<Link className="link" href={`/${locale}/shop/${x.slug}`}>{x.name[locale]}</Link></span>
                  ))}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
