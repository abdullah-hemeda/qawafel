'use client';

import gsap from 'gsap';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { reduced } from '@/components/motion/Motion';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORY_META, categories, fromPrice, products, type CategoryId } from '@/lib/catalog';
import { num, type Locale } from '@/lib/i18n';

type Sort = 'best' | 'low' | 'high';

export function ShopView({ locale, initial }: { locale: Locale; initial: CategoryId | 'all' }) {
  const ar = locale === 'ar';
  const router = useRouter();
  const [cat, setCat] = useState<CategoryId | 'all'>(initial);
  const [sort, setSort] = useState<Sort>('best');
  const grid = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => setCat(initial), [initial]);

  const sorted = useMemo(() => {
    const list = [...products];
    if (sort === 'low') list.sort((a, b) => fromPrice(a) - fromPrice(b));
    if (sort === 'high') list.sort((a, b) => fromPrice(b) - fromPrice(a));
    if (sort === 'best') list.sort((a, b) => Number(!!b.best) - Number(!!a.best));
    return list;
  }, [sort]);
  const groups = (cat === 'all' ? categories.map((c) => c.id) : [cat]).map((id) => ({ id, items: sorted.filter((p) => p.category === id) }));

  const choose = (c: CategoryId | 'all') => {
    setCat(c);
    router.replace(`/${locale}/shop${c === 'all' ? '' : `?c=${c}`}`, { scroll: false });
  };

  // Cards rise in whenever the filter or the sort changes.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!grid.current || reduced()) return;
    gsap.fromTo(grid.current.querySelectorAll('.card'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
  }, [cat, sort]);

  const tabs: [CategoryId | 'all', string, number][] = [
    ['all', ar ? 'الكل' : 'All', products.length],
    ...categories.map((c) => [c.id, c.name[locale], products.filter((p) => p.category === c.id).length] as [CategoryId, string, number]),
  ];

  return (
    <>
      <div className="shop-bar">
        <div className="seg" role="tablist" aria-label={ar ? 'الأقسام' : 'Categories'}>
          {tabs.map(([id, label, n]) => (
            <button key={id} role="tab" aria-selected={cat === id} className={`seg__btn ${cat === id ? 'is-on' : ''}`} onClick={() => choose(id)}>
              {id !== 'all' && <span className="seg__dot" style={{ background: CATEGORY_META[id].color }} />}
              {label}
              <span className="seg__n">{num(n, locale)}</span>
            </button>
          ))}
        </div>
        <label className="sort">
          <span className="caption">{ar ? 'رتّب حسب' : 'Sort by'}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input">
            <option value="best">{ar ? 'الأكثر طلبًا' : 'Most popular'}</option>
            <option value="low">{ar ? 'السعر: من الأقل' : 'Price: low to high'}</option>
            <option value="high">{ar ? 'السعر: من الأعلى' : 'Price: high to low'}</option>
          </select>
        </label>
      </div>

      <div ref={grid}>
        {groups.map((g) => (
          <section key={g.id} className="shop-group" aria-labelledby={`g-${g.id}`}>
            {cat === 'all' && (
              <div className="shop-group__head">
                <h2 id={`g-${g.id}`} className="h2">{categories.find((c) => c.id === g.id)!.name[locale]}</h2>
                <span className="caption">{CATEGORY_META[g.id].line[locale]}</span>
              </div>
            )}
            <div className="grid grid--4">
              {g.items.map((p) => <ProductCard key={p.slug} p={p} locale={locale} sizes="(max-width: 860px) 45vw, 300px" />)}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
