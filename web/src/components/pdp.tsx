'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { inCategory, type Product } from '@/lib/catalog';
import { money, num, t, type Locale } from '@/lib/i18n';
import { FREE_SHIPPING_FROM } from '@/lib/shipping';
import { flyToCart } from './motion/Motion';
import { Photo } from './ui';

const GUIDE: Record<Product['category'], string> = { dates: 'guide-basket', honey: 'guide-tea', oil: 'guide-pour-oil' };

export function Gallery({ p, locale }: { p: Product; locale: Locale }) {
  const imgs = [p.image, GUIDE[p.category], 'house'];
  const [i, setI] = useState(0);
  const alts = locale === 'ar' ? [p.name.ar, 'الدليل', 'بيت سيوي'] : [p.name.en, 'The guide', 'A Siwan house'];
  return (
    <>
      <Photo name={imgs[i]} alt={alts[i]} className="pdp__main" priority sizes="(max-width: 960px) 92vw, 600px" />
      <div className="pdp__thumbs" role="group" aria-label={locale === 'ar' ? 'الصور' : 'Images'}>
        {imgs.map((n, k) => (
          <button key={n} onClick={() => setI(k)} aria-pressed={i === k} aria-label={alts[k]}>
            <Photo name={n} alt="" sizes="96px" />
          </button>
        ))}
      </div>
    </>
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
