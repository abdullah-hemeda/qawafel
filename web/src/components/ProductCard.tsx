'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import { fromPrice, type Product } from '@/lib/catalog';
import { money, t, type Locale } from '@/lib/i18n';
import { flyToCart } from './motion/Motion';
import { Photo } from './ui';

const CAT = { dates: { ar: 'تمر', en: 'Dates' }, honey: { ar: 'عسل', en: 'Honey' }, oil: { ar: 'زيت', en: 'Oil' } } as const;

export function ProductCard({ p, locale, sizes }: { p: Product; locale: Locale; sizes?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const d = t(locale);
  const ar = locale === 'ar';
  const def = p.sizes[0]; // quick add = the size whose price is shown
  const href = `/${locale}/shop/${p.slug}`;
  return (
    <article className="card" style={{ ['--shade' as string]: p.shade }}>
      <Link href={href} className="card__media" aria-label={p.name[locale]} data-cursor={ar ? 'شوف' : 'View'}>
        <Photo name={p.image} alt={p.name[locale]} sizes={sizes} />
      </Link>
      <div className="card__badges">
        <span className={`badge badge--${p.category}`}>{CAT[p.category][locale]}</span>
        {p.best && <span className="badge">{ar ? 'الأكثر طلبًا' : 'Bestseller'}</span>}
      </div>
      <h3 className="card__title"><Link href={href}>{p.name[locale]}</Link></h3>
      <p className="card__taste">{p.taste[locale]}</p>
      <div className="card__foot">
        <span className="stack">
          <span className="caption">{ar ? 'يبدأ من' : 'From'}</span>
          <span className="price">{money(fromPrice(p), locale)}</span>
        </span>
        <button
          className={`icon-btn ${added ? 'is-added' : ''}`}
          aria-label={`${d.add}: ${p.name[locale]} ${def.label[locale]}`}
          onClick={(e) => {
            flyToCart(e.currentTarget.closest('.card')?.querySelector('.card__media'));
            add(p.slug, def.id);
            setAdded(true);
            setTimeout(() => setAdded(false), 1400);
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            {added ? <path d="M4 10.5 8 14l8-8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}
          </svg>
        </button>
      </div>
    </article>
  );
}
