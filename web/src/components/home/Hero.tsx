'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { categories, fromPrice, inCategory, type CategoryId } from '@/lib/catalog';
import { money, type Locale } from '@/lib/i18n';
import { finePointer, reduced } from '../motion/Motion';
import { Photo } from '../ui';

/* Lineup order on screen (the flagship sits in the middle, a little larger). */
const LINEUP: { id: CategoryId; ratio: number; size: number; depth: number }[] = [
  { id: 'honey', ratio: 840 / 677, size: 0.82, depth: 14 },
  { id: 'dates', ratio: 938 / 852, size: 1, depth: 22 },
  { id: 'oil', ratio: 892 / 952, size: 0.9, depth: 10 },
];

/**
 * Hero: one clear promise, one main action, and the whole range standing together on a table,
 * like a shop window. Every product is a door into its category. No carousel, no scroll-jacking.
 */
export function Hero({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from(q('.hl__title .ln > span'), { yPercent: 110, duration: 1.2, stagger: 0.08 })
        .from(q('.hl__kicker, .hl__sub, .hl__ctas'), { y: 20, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.2)
        .from(q('.hl__shelf'), { scaleY: 0.85, opacity: 0, transformOrigin: '50% 100%', duration: 1.2 }, 0.15)
        .from(q('.hl__img'), { yPercent: 40, opacity: 0, duration: 1.3, stagger: 0.09 }, 0.3)
        .from(q('.hl__chip, .hl__badge'), { y: 14, opacity: 0, duration: 0.7, stagger: 0.05 }, 0.7);
      if (window.__qIntroDone) tl.play();
      else window.addEventListener('qawafel:intro-done', () => tl.play(), { once: true });
    }, el);

    // Pointer depth: each product drifts a little by its own amount (transforms only, cheap).
    let off = () => {};
    if (finePointer()) {
      const items = Array.from(el.querySelectorAll<HTMLElement>('.hl__float')).map((n) => ({
        d: parseFloat(n.dataset.depth || '0'),
        x: gsap.quickTo(n, 'x', { duration: 1, ease: 'power3' }),
        y: gsap.quickTo(n, 'y', { duration: 1, ease: 'power3' }),
      }));
      const move = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        items.forEach((l) => { l.x(nx * l.d); l.y(ny * l.d * 0.5); });
      };
      el.addEventListener('pointermove', move);
      off = () => el.removeEventListener('pointermove', move);
    }
    return () => { off(); ctx.revert(); };
  }, []);

  return (
    <section ref={root} className="hl" aria-label={ar ? 'قوافل' : 'Qawafel'}>
      <div className="hl__copy container">
        <p className="hl__kicker">{ar ? 'تمر  |  عسل  |  زيت زيتون' : 'Dates  |  Honey  |  Olive oil'}</p>
        <h1 className="hl__title">
          <span className="ln"><span>{ar ? 'أطيب التمر والعسل والزيت،' : 'The finest dates, honey and oil,'}</span></span>
          <span className="ln"><span>{ar ? <>لحد <em>باب بيتك.</em></> : <>right to <em>your door.</em></>}</span></span>
        </h1>
        <p className="hl__sub">{ar ? 'بنختار كل حبة وكل برطمان بنفسنا، ونوصّلهم طازة لكل المحافظات.' : 'We pick every date and every jar ourselves, and deliver them fresh across Egypt.'}</p>
        <div className="hl__ctas">
          <Link href={`/${locale}/shop`} className="btn btn--primary btn--l" data-magnetic>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
          <Link href={`/${locale}/box`} className="btn btn--secondary btn--l" data-magnetic>{ar ? 'اعمل صندوقك' : 'Build a box'}</Link>
        </div>
      </div>

      <div className="hl__stage container">
        <div className="hl__shelf" aria-hidden>
          <span className="hl__badge hl__badge--a">{ar ? 'الدفع عند الاستلام' : 'Cash on delivery'}</span>
          <span className="hl__badge hl__badge--b">{ar ? 'شحن لكل المحافظات' : 'Delivery across Egypt'}</span>
        </div>
        <div className="hl__row">
          {LINEUP.map((x, i) => {
            const c = categories.find((k) => k.id === x.id)!;
            const min = Math.min(...inCategory(x.id).map(fromPrice));
            return (
              <Link key={x.id} href={`/${locale}/shop?c=${x.id}`} className={`hl__prod hl__prod--${x.id}`} style={{ ['--s' as string]: x.size }} data-cursor={ar ? 'تسوّق' : 'Shop'}>
                <span className="hl__float" data-depth={x.depth}>
                  <span className="hl__img" style={{ aspectRatio: x.ratio }}>
                    <Photo name={`cut-${x.id}`} alt={c.name[locale]} sizes="(max-width: 860px) 40vw, 440px" priority={i === 1} />
                  </span>
                </span>
                <span className="hl__ground" aria-hidden />
                <span className="hl__chip">
                  <strong>{c.name[locale]}</strong>
                  <span>{ar ? `من ${money(min, locale)}` : `from ${money(min, locale)}`}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
