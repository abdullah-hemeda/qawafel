'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { inCategory } from '@/lib/catalog';
import { num, type Locale } from '@/lib/i18n';
import { Photo } from './ui';

/** Hero scene: scroll-linked depth (transform only). Frame-sequence version comes once the guide animation is produced. */
export function HeroScene({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / r.height));
      el.style.setProperty('--p', p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener('scroll', onScroll, { passive: true });
    tick();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={ref} className="hero__scene">
      <Photo name="hero" alt={alt} priority cover sizes="(max-width: 960px) 100vw, 60vw" className="hero__photo" />
    </div>
  );
}

const SHADES = ['#CB772E', '#723719', '#9A5127', '#B5652A', '#5E2C14', '#A65A2B', '#8A4A22'];

export function ExploreDates({ locale }: { locale: Locale }) {
  const list = inCategory('dates');
  const [open, setOpen] = useState(list.length - 1);
  const ar = locale === 'ar';
  const cur = list[open];
  return (
    <div className="explore">
      {list.map((p, i) =>
        i === open ? (
          <div key={p.slug} className="explore__open" id="explore-panel" role="region" aria-label={p.name[locale]}>
            <Photo name={p.image} alt={p.name[locale]} className="explore__photo" sizes="(max-width: 860px) 90vw, 360px" />
            <div className="stack" style={{ gap: 14 }}>
              <p className="kicker">{ar ? `النوع ${num(i + 1, locale)} من ${num(list.length, locale)}` : `Kind ${i + 1} of ${list.length}`}</p>
              <h3 className="h1" style={{ fontSize: 'clamp(28px,3vw,40px)' }}>{cur.name[locale]}</h3>
              <p className="body-l" style={{ fontSize: 17 }}>{ar ? `من ${cur.origin.ar}. [وصف الطعم والقوام هيتكتب مع بياناتك]` : `From ${cur.origin.en}. [Tasting notes to come]`}</p>
              <Link href={`/${locale}/shop/${cur.slug}`} className="btn btn--primary" style={{ alignSelf: 'flex-start' }}>{ar ? `تسوّق ${cur.name.ar}` : `Shop ${cur.name.en}`}</Link>
            </div>
          </div>
        ) : (
          <button key={p.slug} className="explore__strip" style={{ background: SHADES[i % SHADES.length] }} onClick={() => setOpen(i)} aria-controls="explore-panel" aria-expanded="false">
            <span>{p.name[locale]}</span>
          </button>
        ),
      )}
    </div>
  );
}
