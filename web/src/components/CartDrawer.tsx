'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { linePrice, useCart, type Line } from '@/lib/cart';
import { bySlug } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';
import { FREE_SHIPPING_FROM } from '@/lib/shipping';
import { Photo } from './ui';

export function lineInfo(l: Line, locale: Locale) {
  const ar = locale === 'ar';
  const p = bySlug(l.slug);
  if (l.box) {
    const kinds = Object.keys(l.box.items).map((s) => bySlug(s)?.name[locale]).filter(Boolean);
    return { name: ar ? `صندوق ${num(l.box.size, locale)} علب` : `Box of ${l.box.size}`, sub: kinds.slice(0, 3).join(ar ? '، ' : ', ') + (kinds.length > 3 ? (ar ? ' وغيرهم' : ' and more') : ''), image: 'guide-tea' };
  }
  return { name: p?.name[locale] ?? l.slug, sub: p?.sizes.find((s) => s.id === l.size)?.label[locale] ?? '', image: p?.image ?? 'dates' };
}

export function CartDrawer({ locale }: { locale: Locale }) {
  const { open, setOpen, lines, setQty, remove, subtotal, count } = useCart();
  const ar = locale === 'ar';
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, setOpen]);

  const left = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  return (
    <div className={`cart ${open ? 'is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="scrim" onClick={() => setOpen(false)} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label={ar ? 'السلة' : 'Cart'} ref={panel} tabIndex={-1} data-lenis-prevent>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2">{ar ? `سلتك (${num(count, locale)})` : `Your cart (${count})`}</h2>
          <button className="btn btn--ghost" onClick={() => setOpen(false)} aria-label={ar ? 'اقفل' : 'Close'}>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden><path d="M5 5l12 12M17 5 5 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>

        {lines.length > 0 && (
          <div className="ship-meter">
            <span>{left > 0 ? (ar ? <>ضيف بـ <strong>{money(left, locale)}</strong> وخد الشحن مجاني</> : <>Add <strong>{money(left, locale)}</strong> for free delivery</>) : ar ? 'الشحن عليك مجاني' : 'Your delivery is free'}</span>
            <div className="progress"><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100)}%` }} /></div>
          </div>
        )}

        {lines.length === 0 ? (
          <div className="stack" style={{ gap: 16, alignItems: 'center', textAlign: 'center', paddingBlock: 32 }}>
            <Photo name="guide-basket" alt="" style={{ width: 108, aspectRatio: '1018 / 2406' }} sizes="108px" />
            <p className="body-l">{ar ? 'السلة لسه فاضية.' : 'Your cart is empty.'}</p>
            <Link href={`/${locale}/shop`} className="btn btn--primary" onClick={() => setOpen(false)}>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
          </div>
        ) : (
          <ul className="cart__lines">
            {lines.map((l) => {
              const info = lineInfo(l, locale);
              return (
                <li key={l.key} className="cart__line">
                  <Photo name={info.image} alt="" className="cart__img" sizes="72px" />
                  <div className="stack" style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <strong className="cart__name">{info.name}</strong>
                    <span className="caption">{info.sub}</span>
                    <div className="row" style={{ justifyContent: 'space-between', marginBlockStart: 6 }}>
                      <div className="stepper stepper--s" role="group" aria-label={ar ? 'الكمية' : 'Quantity'}>
                        <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={ar ? 'قلّل' : 'Decrease'}>−</button>
                        <output aria-live="polite">{num(l.qty, locale)}</output>
                        <button className="plus" onClick={() => setQty(l.key, l.qty + 1)} aria-label={ar ? 'زوّد' : 'Increase'}>+</button>
                      </div>
                      <span className="price">{money(linePrice(l) * l.qty, locale)}</span>
                    </div>
                  </div>
                  <button className="cart__rm" onClick={() => remove(l.key)} aria-label={ar ? `شيل ${info.name}` : `Remove ${info.name}`}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {lines.length > 0 && (
          <div className="stack" style={{ gap: 10, marginBlockStart: 'auto' }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span>{ar ? 'المنتجات' : 'Subtotal'}</span>
              <span className="price" style={{ fontSize: 22 }}>{money(subtotal, locale)}</span>
            </div>
            <Link href={`/${locale}/checkout`} className="btn btn--primary btn--l btn--block" onClick={() => setOpen(false)}>
              {ar ? 'كمّل الطلب' : 'Checkout'}
            </Link>
            <span className="caption" style={{ textAlign: 'center' }}>{ar ? 'الدفع عند الاستلام أو إنستاباي. الشحن بيتحسب في الخطوة الجاية.' : 'Cash on delivery or InstaPay. Delivery is calculated next.'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Small confirmation after adding, so browsing isn't interrupted by the drawer. */
export function AddedToast({ locale }: { locale: Locale }) {
  const { setOpen, count, subtotal } = useCart();
  const ar = locale === 'ar';
  const [item, setItem] = useState<{ slug: string; size: string; k: number } | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ slug: string; size: string }>).detail;
      setItem({ ...d, k: Date.now() });
      clearTimeout(t);
      t = setTimeout(() => setItem(null), 4000);
    };
    window.addEventListener('qawafel:added', on);
    return () => { window.removeEventListener('qawafel:added', on); clearTimeout(t); };
  }, []);
  const p = item ? bySlug(item.slug) : null;
  const left = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  return (
    <div className={`toast ${item ? 'is-on' : ''}`} role="status" aria-live="polite">
      {p && item && (
        <div className="toast__in" key={item.k}>
          <span className="say__band" aria-hidden />
          <Photo name={p.image} alt="" className="toast__img" sizes="56px" />
          <div className="stack" style={{ minWidth: 0, flex: 1 }}>
            <strong>{ar ? 'اتضاف للسلة' : 'Added to cart'}</strong>
            <span className="caption">
              {p.name[locale]}  |  {left > 0 ? (ar ? `فاضل ${money(left, locale)} على الشحن المجاني` : `${money(left, locale)} to free delivery`) : (ar ? 'الشحن عليك مجاني' : 'Free delivery unlocked')}
            </span>
          </div>
          <button className="btn btn--primary" onClick={() => { setItem(null); setOpen(true); }}>
            {ar ? `السلة (${num(count, locale)})` : `Cart (${count})`}
          </button>
        </div>
      )}
    </div>
  );
}
