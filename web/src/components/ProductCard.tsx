'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import { type Product } from '@/lib/catalog';
import { money, t, type Locale } from '@/lib/i18n';
import { Photo } from './ui';

const CAT = { dates: { ar: 'تمر', en: 'Dates' }, honey: { ar: 'عسل', en: 'Honey' }, oil: { ar: 'زيت', en: 'Oil' } } as const;

export function ProductCard({ p, locale, sizes }: { p: Product; locale: Locale; sizes?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const d = t(locale);
  const def = p.sizes[Math.min(1, p.sizes.length - 1)];
  const href = `/${locale}/shop/${p.slug}`;
  return (
    <article className="card reveal">
      <Link href={href} aria-label={p.name[locale]}>
        <Photo name={p.image} alt={p.name[locale]} sizes={sizes} />
      </Link>
      <div className="card__badges">
        <span className={`badge badge--${p.category}`}>{CAT[p.category][locale]}</span>
        <span className="badge">{p.origin[locale] ?? (locale === 'ar' ? '[المصدر]' : '[origin]')}</span>
      </div>
      <h3 className="card__title"><Link href={href}>{p.name[locale]}</Link></h3>
      <span className="caption">{p.sizes.map((s) => s.label[locale]).join(locale === 'ar' ? ' | ' : ' · ')}</span>
      <div className="card__foot">
        <span className="price">{money(p.price[def.id], locale)}</span>
        <button
          className={`icon-btn ${added ? 'is-added' : ''}`}
          aria-label={`${d.add}: ${p.name[locale]} ${def.label[locale]}`}
          onClick={() => {
            add(p.slug, def.id);
            setAdded(true);
            setTimeout(() => setAdded(false), 1400);
          }}
        >
          {added ? '✓' : '+'}
        </button>
      </div>
    </article>
  );
}
