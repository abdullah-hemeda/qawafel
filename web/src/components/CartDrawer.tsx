'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useCart } from '@/lib/cart';
import { bySlug } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';
import { Photo } from './ui';

export function CartDrawer({ locale }: { locale: Locale }) {
  const { open, setOpen, lines, setQty, subtotal, count } = useCart();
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

  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={() => setOpen(false)} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label={ar ? 'السلة' : 'Cart'} ref={panel} tabIndex={-1}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2">{ar ? `سلتك (${num(count, locale)})` : `Your cart (${count})`}</h2>
          <button className="btn btn--ghost" onClick={() => setOpen(false)} aria-label={ar ? 'اقفل' : 'Close'}>✕</button>
        </div>

        {/* TODO(client): free-shipping threshold pending — progress shown as design placeholder */}
        <div style={{ background: 'var(--sand)', borderRadius: 18, padding: 14 }} className="stack">
          <span style={{ fontSize: 14, fontWeight: 500 }}>{ar ? 'فاضلك — ج.م وتاخد شحن مجاني' : 'EGP — more for free delivery'}</span>
          <div className="progress" style={{ marginBlockStart: 8 }}><span style={{ width: `${Math.min(100, count * 20)}%` }} /></div>
        </div>

        {lines.length === 0 ? (
          <div className="stack" style={{ gap: 16, alignItems: 'center', textAlign: 'center', paddingBlock: 32 }}>
            <Photo name="guide-basket" alt="" style={{ width: 180, aspectRatio: '.83' }} sizes="180px" />
            <p className="body-l">{ar ? 'السلة لسه فاضية.' : 'Your cart is empty.'}</p>
            <Link href={`/${locale}/shop`} className="btn btn--primary" onClick={() => setOpen(false)}>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
          </div>
        ) : (
          <ul className="stack" style={{ gap: 14, listStyle: 'none', padding: 0, margin: 0 }}>
            {lines.map((l) => {
              const p = bySlug(l.slug);
              const name = l.box ? (ar ? `صندوق ${num(l.box.size, locale)} علب` : `Box of ${l.box.size}`) : p?.name[locale] ?? l.slug;
              const size = l.box ? (ar ? 'تشكيلة' : 'Mixed') : p?.sizes.find((s) => s.id === l.size)?.label[locale];
              return (
                <li key={l.key} className="row" style={{ gap: 12, justifyContent: 'space-between' }}>
                  <div className="row" style={{ gap: 12 }}>
                    <Photo name={p?.image ?? 'guide-tea'} alt="" style={{ width: 72, height: 72, borderRadius: 16 }} sizes="72px" />
                    <div className="stack">
                      <strong>{name}</strong>
                      <span className="caption">{size}</span>
                      <span className="price" style={{ fontSize: 14 }}>{money(p?.price[l.size] ?? null, locale)}</span>
                    </div>
                  </div>
                  <div className="stepper" role="group" aria-label={ar ? 'الكمية' : 'Quantity'}>
                    <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={ar ? 'قلّل' : 'Decrease'}>−</button>
                    <output aria-live="polite">{num(l.qty, locale)}</output>
                    <button className="plus" onClick={() => setQty(l.key, l.qty + 1)} aria-label={ar ? 'زوّد' : 'Increase'}>+</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {lines.length > 0 && (
          <div className="stack" style={{ gap: 10, marginBlockStart: 'auto' }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span>{ar ? 'الإجمالي' : 'Subtotal'}</span>
              <span className="price" style={{ fontSize: 20 }}>{money(subtotal, locale)}</span>
            </div>
            <Link href={`/${locale}/checkout`} className="btn btn--primary btn--l btn--block" onClick={() => setOpen(false)}>
              {ar ? 'كمّل للدفع' : 'Checkout'}
            </Link>
            <span className="caption" style={{ textAlign: 'center' }}>{ar ? 'الدفع عند الاستلام أو إنستاباي' : 'Cash on delivery or InstaPay'}</span>
          </div>
        )}
      </div>
    </>
  );
}
