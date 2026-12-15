'use client';

import Link from 'next/link';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { inCategory, type Product } from '@/lib/catalog';
import { money, num, t, type Locale } from '@/lib/i18n';
import { FREE_SHIPPING_FROM } from '@/lib/shipping';
import { flyToCart } from './motion/Motion';
import { Photo } from './ui';

type T = { ar: string; en: string };
const GUIDE: Record<Product['category'], string> = { dates: 'guide-q-taste', honey: 'guide-q-taste-honey', oil: 'guide-q-taste-oil' };

/* Approximate values from general nutrition tables; TEMPORARY until the client confirms per product. */
const FACTS: Record<Product['category'], { per: T; items: { v: T; l: T; c: string }[]; note: T }> = {
  dates: { per: { ar: 'لكل ١٠٠ جم تقريبًا', en: 'Per 100 g, approx.' }, note: { ar: 'سكر طبيعي من التمرة نفسها، من غير أي إضافات.', en: 'Natural sugar from the fruit itself, nothing added.' }, items: [
    { v: { ar: '٢٨٠', en: '280' }, l: { ar: 'سعر حراري', en: 'kcal' }, c: 'var(--amber)' },
    { v: { ar: '٧ جم', en: '7 g' }, l: { ar: 'ألياف', en: 'Fibre' }, c: 'var(--green)' },
    { v: { ar: '٦٥٠ مجم', en: '650 mg' }, l: { ar: 'بوتاسيوم', en: 'Potassium' }, c: 'var(--rust)' },
    { v: { ar: '٠٫٤ جم', en: '0.4 g' }, l: { ar: 'دهون', en: 'Fat' }, c: 'var(--caramel)' },
  ] },
  honey: { per: { ar: 'لكل معلقة كبيرة (٢١ جم) تقريبًا', en: 'Per tablespoon (21 g), approx.' }, note: { ar: 'عسل طبيعي، مش متسخن ومفيهوش سكر مضاف.', en: 'Raw honey, never heated, no added sugar.' }, items: [
    { v: { ar: '٦٤', en: '64' }, l: { ar: 'سعر حراري', en: 'kcal' }, c: 'var(--amber)' },
    { v: { ar: '١٧ جم', en: '17 g' }, l: { ar: 'سكريات طبيعية', en: 'Natural sugars' }, c: 'var(--caramel)' },
    { v: { ar: 'صفر', en: '0' }, l: { ar: 'سكر مضاف', en: 'Added sugar' }, c: 'var(--green)' },
    { v: { ar: 'صفر', en: '0' }, l: { ar: 'دهون', en: 'Fat' }, c: 'var(--rust)' },
  ] },
  oil: { per: { ar: 'لكل معلقة كبيرة (١٤ جم) تقريبًا', en: 'Per tablespoon (14 g), approx.' }, note: { ar: 'معصور على البارد، فبيحتفظ بطعم الزيتون وفوايده.', en: 'Cold-pressed, so it keeps the olive taste and goodness.' }, items: [
    { v: { ar: '١١٩', en: '119' }, l: { ar: 'سعر حراري', en: 'kcal' }, c: 'var(--amber)' },
    { v: { ar: '١٠ جم', en: '10 g' }, l: { ar: 'دهون مفيدة', en: 'Good fats' }, c: 'var(--green)' },
    { v: { ar: '١٣٪', en: '13%' }, l: { ar: 'فيتامين E', en: 'Vitamin E' }, c: 'var(--rust)' },
    { v: { ar: 'صفر', en: '0' }, l: { ar: 'كوليسترول', en: 'Cholesterol' }, c: 'var(--caramel)' },
  ] },
};
const VS: Record<Product['category'], { them: T; rows: [T, T][] }> = {
  dates: { them: { ar: 'حلويات جاهزة', en: 'Packaged sweets' }, rows: [
    [{ ar: 'سكر طبيعي', en: 'Natural sugar' }, { ar: 'سكر مضاف', en: 'Added sugar' }],
    [{ ar: 'فيه ألياف', en: 'Has fibre' }, { ar: 'تقريبًا من غير ألياف', en: 'Almost no fibre' }],
    [{ ar: 'من غير مواد حافظة', en: 'No preservatives' }, { ar: 'مواد حافظة وألوان', en: 'Preservatives, colours' }],
  ] },
  honey: { them: { ar: 'عسل مخلوط', en: 'Blended honey' }, rows: [
    [{ ar: 'طبيعي ١٠٠٪', en: '100% natural' }, { ar: 'ممكن يتخلط بشربات', en: 'May be cut with syrup' }],
    [{ ar: 'مش متسخن', en: 'Never heated' }, { ar: 'متسخن علشان يفضل سايل', en: 'Heated to stay runny' }],
    [{ ar: 'من منحل معروف', en: 'From a known apiary' }, { ar: 'مصدره مش معروف', en: 'Unknown source' }],
  ] },
  oil: { them: { ar: 'زيت طعام عادي', en: 'Regular cooking oil' }, rows: [
    [{ ar: 'معصور على البارد', en: 'Cold-pressed' }, { ar: 'متكرر بالحرارة', en: 'Heat-refined' }],
    [{ ar: 'مضادات أكسدة طبيعية', en: 'Natural antioxidants' }, { ar: 'بتضيع في التكرير', en: 'Lost in refining' }],
    [{ ar: 'طعم زيتون حقيقي', en: 'Real olive taste' }, { ar: 'من غير طعم', en: 'No taste' }],
  ] },
};
const TIP: Record<Product['category'], T> = {
  dates: { ar: 'خليه في علبة مقفولة في التلاجة، ولو عايز تخزنه سنة حطه في الفريزر. وطلّعه قبل ما تاكله بربع ساعة.', en: 'Keep it sealed in the fridge, or freeze it for a year. Take it out 15 minutes before eating.' },
  honey: { ar: 'متحطوش في التلاجة. ولو جمد، حط البرطمان في مية دافية وهيرجع زي ما كان.', en: 'Never in the fridge. If it crystallises, stand the jar in warm water.' },
  oil: { ar: 'بعيد عن الشمس والبوتاجاز، واقفل الإزازة كويس بعد كل استخدام.', en: 'Away from sunlight and the stove, and close the bottle well after each use.' },
};

const ICON: Record<string, React.ReactNode> = {
  facts: <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M7 25V15M13 25V8M19 25v-7M25 25V11" /></svg>,
  vs: <span className="pg__vs-ic">VS</span>,
};

export function Gallery({ p, locale, specs }: { p: Product; locale: Locale; specs: { label: string; value: string }[] }) {
  const ar = locale === 'ar';
  const c = p.category;
  const [i, setI] = useState(0);
  const f = FACTS[c], vs = VS[c];
  const slides = [
    { key: 'photo', label: ar ? 'الصورة' : 'Photo' },
    { key: 'facts', label: ar ? 'التغذية' : 'Nutrition' },
    { key: 'vs', label: ar ? 'مقارنة' : 'Compare' },
    { key: 'tip', label: ar ? 'نصيحة' : 'Tip' },
  ];
  return (
    <div className="pg-wrap">
      <div className="pg__thumbs" role="tablist" aria-label={ar ? 'الصور' : 'Images'}>
        {slides.map((s, k) => (
          <button key={s.key} type="button" role="tab" onClick={() => setI(k)} aria-selected={i === k} className="pg__thumb">
            <span className="pg__thumb-box">
              {s.key === 'photo' ? <Photo name={p.image} alt="" sizes="80px" /> : s.key === 'tip' ? <Photo name={GUIDE[c]} alt="" sizes="80px" className="pg__thumb-guide" /> : ICON[s.key]}
            </span>
            <span className="pg__thumb-label">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="pg">
        <div className={`pg__slide pg__photo ${i === 0 ? 'is-on' : ''}`} aria-hidden={i !== 0}>
          <Photo name={p.image} alt={p.name[locale]} className="pdp__main" priority sizes="(max-width: 960px) 92vw, 600px" />
          <ul className="pg__specs">
            {specs.map((s) => <li key={s.label}><span>{s.label}</span><strong>{s.value}</strong></li>)}
          </ul>
        </div>

        <div className={`pg__slide pg__panel pg__facts ${i === 1 ? 'is-on' : ''}`} aria-hidden={i !== 1}>
          <header><p className="pg__kicker">{f.per[locale]}</p><h3 className="pg__title">{ar ? `إيه اللي في ${p.name.ar}؟` : `What is in ${p.name.en}?`}</h3></header>
          <ul className="pg__grid">
            {f.items.map((x) => <li key={x.l.en}><strong>{x.v[locale]}</strong><span>{x.l[locale]}</span></li>)}
          </ul>
          <p className="pg__note">{f.note[locale]}</p>
        </div>

        <div className={`pg__slide pg__panel pg__vs ${i === 2 ? 'is-on' : ''}`} aria-hidden={i !== 2}>
          <header><p className="pg__kicker">{ar ? 'الفرق بالبلدي' : 'The difference'}</p><h3 className="pg__title">{ar ? `${p.name.ar} ولا ${vs.them.ar}؟` : `${p.name.en} or ${vs.them.en}?`}</h3></header>
          <div className="pg__table">
            <div className="pg__row pg__row--head"><span className="pg__us">{ar ? 'قوافل' : 'Qawafel'}</span><span className="pg__them">{vs.them[locale]}</span></div>
            {vs.rows.map(([a, b2]) => (
              <div key={a.en} className="pg__row"><span className="pg__yes">{a[locale]}</span><span className="pg__no">{b2[locale]}</span></div>
            ))}
          </div>
        </div>

        <div className={`pg__slide pg__panel pg__tip ${i === 3 ? 'is-on' : ''}`} aria-hidden={i !== 3}>
          <div className="pg__bubble">
            <span className="pg__who">{ar ? 'نصيحة عم الحج' : "Uncle Hajj's tip"}</span>
            <p>{TIP[c][locale]}</p>
          </div>
          <Photo name={GUIDE[c]} alt="" className="pg__guide" sizes="300px" />
        </div>
      </div>
    </div>
  );
}

export function Buy({ p, locale }: { p: Product; locale: Locale }) {
  const d = t(locale);
  const ar = locale === 'ar';
  const { add } = useCart();
  const [size, setSize] = useState(p.sizes[Math.min(1, p.sizes.length - 1)].id);
  const [qty, setQty] = useState(1);
  const siblings = inCategory(p.category);
  // Mobile sticky bar only appears once the main add-to-cart row has scrolled out of view.
  const atcRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    const el = atcRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const price = p.price[size];
  const total = price * qty;
  const cta = `${d.add}  |  ${money(total, locale)}`;
  // saving per gram against the smallest size
  const save = (i: number) => Math.round((1 - p.price[p.sizes[i].id] / p.sizes[i].grams / (p.price[p.sizes[0].id] / p.sizes[0].grams)) * 100);
  const sizeSub = (i: number) => (ar ? ['للتجربة', 'الأكثر طلبًا', 'وفّر في سعر الكيلو'][i] : ['To try', 'Most popular', 'Best value per kg'][i]);

  return (
    <>
      <p className="pdp__label" id="kind">{ar ? 'النوع' : 'Kind'}</p>
      <div className="row" style={{ gap: 10, flexWrap: 'wrap' }} role="radiogroup" aria-labelledby="kind">
        {siblings.map((s) => (
          <Link key={s.slug} href={`/${locale}/shop/${s.slug}`} className={`chip ${s.slug === p.slug ? 'is-active' : ''}`} role="radio" aria-checked={s.slug === p.slug} scroll={false} style={{ ['--dot' as string]: 'var(--caramel)' }}>
            <span className="dot" />{s.name[locale]}
          </Link>
        ))}
      </div>

      <p className="pdp__label" id="size">{ar ? 'الحجم' : 'Size'}</p>
      <div className="stack" style={{ gap: 12 }} role="radiogroup" aria-labelledby="size">
        {p.sizes.map((s, i) => (
          <div key={s.id} className="stack">
            {save(i) >= 5 && <span className="badge badge--accent size-tag">{ar ? `وفّر ${num(save(i), locale)}٪` : `Save ${save(i)}%`}</span>}
            <button className="size-card" role="radio" aria-checked={size === s.id} onClick={() => setSize(s.id)}>
              <span className="row" style={{ gap: 14 }}>
                <Photo name={p.image} alt="" sizes="52px" />
                <span className="stack">
                  <strong style={{ fontSize: 19 }}>{s.label[locale]}</strong>
                  <span className="caption">{sizeSub(i)}</span>
                </span>
              </span>
              <span className="stack" style={{ alignItems: 'flex-end' }}>
                <span className="price" style={{ fontSize: 19 }}>{money(p.price[s.id], locale)}</span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <Link href={`/${locale}/box`} className="row" style={{ justifyContent: 'space-between', background: 'var(--sand)', borderRadius: 20, padding: '14px 20px' }}>
        <span>{ar ? 'عايز تشكيلة من كذا نوع؟' : 'Want a mix of kinds?'}</span>
        <strong style={{ color: 'var(--rust)' }}>{ar ? 'اعمل صندوقك ←' : 'Build your box →'}</strong>
      </Link>

      <div className="row" style={{ gap: 12 }} ref={atcRef}>
        <div className="stepper" role="group" aria-label={ar ? 'الكمية' : 'Quantity'}>
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label={ar ? 'قلّل' : 'Decrease'}>−</button>
          <output aria-live="polite">{num(qty, locale)}</output>
          <button className="plus" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label={ar ? 'زوّد' : 'Increase'}>+</button>
        </div>
        <button className="btn btn--primary btn--l" style={{ flex: 1 }} onClick={() => { flyToCart(document.querySelector('.pdp__main')); add(p.slug, size, qty); }}>{cta}</button>
      </div>
      <p className="caption" style={{ textAlign: 'center', margin: 0 }}>
        {ar ? `الدفع عند الاستلام  |  بيوصل في يوم لـ ٦ أيام  |  شحن مجاني فوق ${money(FREE_SHIPPING_FROM, locale)}` : `Cash on delivery  |  1 to 6 days  |  Free delivery over ${money(FREE_SHIPPING_FROM, locale)}`}
      </p>

      <div className={`sticky-atc ${showSticky ? 'is-on' : ''}`} aria-hidden={!showSticky} inert={!showSticky}>
        <button className="btn btn--primary btn--l" onClick={() => { flyToCart(document.querySelector('.pdp__main')); add(p.slug, size, qty); }}>{cta}</button>
      </div>
    </>
  );
}
