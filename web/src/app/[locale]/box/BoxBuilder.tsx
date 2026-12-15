'use client';

import { useEffect, useMemo, useState } from 'react';
import { Photo } from '@/components/ui';
import { useCart, type BoxLine } from '@/lib/cart';
import { categories, products, type CategoryId } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';

const SIZES: BoxLine['size'][] = [4, 6, 9];
const KEY = 'qawafel.box.v1';

export function BoxBuilder({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const { addBox } = useCart();
  const [size, setSize] = useState<BoxLine['size']>(6);
  const [tab, setTab] = useState<CategoryId>('dates');
  const [items, setItems] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');
  const [wrap, setWrap] = useState(true);

  // Keep the box if the page is closed (agreed UX).
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (s) { setSize(s.size); setItems(s.items); setNote(s.note ?? ''); setWrap(s.wrap ?? true); }
    } catch {}
  }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ size, items, note, wrap })); }, [size, items, note, wrap]);

  const filled = useMemo(() => Object.values(items).reduce((a, b) => a + b, 0), [items]);
  const left = size - filled;
  const slots = useMemo(() => Object.entries(items).flatMap(([slug, n]) => Array(n).fill(slug) as string[]), [items]);

  const inc = (slug: string, d: number) =>
    setItems((s) => {
      const n = Math.max(0, (s[slug] ?? 0) + d);
      if (d > 0 && filled >= size) return s;
      const next = { ...s, [slug]: n };
      if (!n) delete next[slug];
      return next;
    });
  const changeSize = (n: BoxLine['size']) => {
    setSize(n);
    // trim overflow from the last-added items
    setItems((s) => {
      let over = Object.values(s).reduce((a, b) => a + b, 0) - n;
      const e = Object.entries(s).reverse().map(([k, v]) => { const cut = Math.min(v, Math.max(0, over)); over -= cut; return [k, v - cut] as const; });
      return Object.fromEntries(e.filter(([, v]) => v > 0));
    });
  };
  const surprise = () => {
    const pool = products.filter((p) => p.category !== 'oil' || size >= 6);
    const next = { ...items };
    let f = filled, i = 0;
    while (f < size) { const p = pool[(i * 5 + size) % pool.length]; next[p.slug] = (next[p.slug] ?? 0) + 1; f++; i++; }
    setItems(next);
  };
  const imageOf = (slug: string) => products.find((p) => p.slug === slug)?.image ?? 'dates';

  return (
    <div className="box">
      <div className="box__steps">
        <h2 className="h3">{ar ? '١  اختار المقاس' : '1  Choose a size'}</h2>
        <div className="box__sizes" role="radiogroup" aria-label={ar ? 'مقاس الصندوق' : 'Box size'}>
          {SIZES.map((n, i) => (
            <button key={n} role="radio" aria-checked={size === n} className="box__size" onClick={() => changeSize(n)}>
              {i === 1 && <span className="badge badge--honey">{ar ? 'الأكتر طلبًا' : 'Most popular'}</span>}
              {i === 2 && <span className="badge badge--accent">{ar ? 'شحن مجاني' : 'Free delivery'}</span>}
              <span className="box__n">{num(n, locale)}</span>
              <span className="caption">{ar ? ['صغير', 'وسط', 'كبير'][i] + '  |  علب' : ['Small', 'Medium', 'Large'][i] + ' · jars'}</span>
              <span className="price">{money(null, locale)}</span>
            </button>
          ))}
        </div>

        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h2 className="h3">{ar ? '٢  املاه' : '2  Fill it'}</h2>
          <div className="row" style={{ gap: 8 }} role="tablist">
            {categories.map((c) => (
              <button key={c.id} role="tab" aria-selected={tab === c.id} className={`chip chip--solid ${tab === c.id ? 'is-active' : ''}`} onClick={() => setTab(c.id)}>{c.name[locale]}</button>
            ))}
          </div>
        </div>
        <div className="grid box__grid">
          {products.filter((p) => p.category === tab).map((p) => {
            const q = items[p.slug] ?? 0;
            return (
              <div key={p.slug} className={`card box__item ${q ? 'is-picked' : ''}`}>
                <Photo name={p.image} alt={p.name[locale]} sizes="200px" />
                <strong>{p.name[locale]}</strong>
                <span className="caption">{ar ? 'علبة [الوزن]' : 'Jar [weight]'}</span>
                <div className="stepper" role="group" aria-label={p.name[locale]}>
                  <button onClick={() => inc(p.slug, -1)} disabled={!q} aria-label={ar ? 'شيل' : 'Remove'}>−</button>
                  <output>{num(q, locale)}</output>
                  <button className="plus" onClick={() => inc(p.slug, 1)} disabled={left <= 0} aria-label={ar ? 'ضيف' : 'Add'}>+</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="box__side" aria-label={ar ? 'صندوقك' : 'Your box'}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2">{ar ? 'صندوقك' : 'Your box'}</h2>
          <span className="caption" aria-live="polite">{ar ? `${num(filled, locale)} من ${num(size, locale)}` : `${filled} of ${size}`}</span>
        </div>
        <div className="progress" style={{ background: 'var(--sand)' }}><span style={{ width: `${(filled / size) * 100}%` }} /></div>
        <div className="box__slots" style={{ gridTemplateColumns: `repeat(${size === 4 ? 2 : 3}, 1fr)` }}>
          {Array.from({ length: size }, (_, i) =>
            slots[i] ? (
              <button key={i} className="box__slot" onClick={() => inc(slots[i], -1)} aria-label={ar ? 'شيل من الصندوق' : 'Remove from box'}>
                <Photo name={imageOf(slots[i])} alt="" sizes="100px" />
              </button>
            ) : (
              <span key={i} className="box__slot is-empty" aria-hidden>+</span>
            ),
          )}
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="chip" onClick={surprise} disabled={left <= 0}>✦ {ar ? 'فاجئني' : 'Surprise me'}</button>
          <button className="chip" onClick={() => setItems({})}>{ar ? 'امسح' : 'Clear'}</button>
        </div>
        <div className="stack" style={{ gap: 10, background: 'var(--sand)', borderRadius: 20, padding: 16 }}>
          <label htmlFor="note" style={{ fontWeight: 600 }}>{ar ? 'كارت إهداء' : 'Gift card'}</label>
          <textarea id="note" rows={3} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder={ar ? 'اكتب رسالتك هنا…' : 'Write your message…'} className="input" />
          <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} /> {ar ? 'تغليف بشريط سيوي' : 'Siwan ribbon wrap'}</label>
        </div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span>{ar ? 'الإجمالي' : 'Total'}</span><span className="price" style={{ fontSize: 22 }}>{money(null, locale)}</span>
        </div>
        <button className="btn btn--primary btn--l btn--block" disabled={left > 0} onClick={() => { addBox({ size, items, note, wrap }); setItems({}); setNote(''); }}>
          {left > 0 ? (ar ? `ضيف ${num(left, locale)} كمان عشان تكمّل` : `Add ${left} more to finish`) : ar ? 'أضف الصندوق للسلة' : 'Add box to cart'}
        </button>
      </aside>
    </div>
  );
}
