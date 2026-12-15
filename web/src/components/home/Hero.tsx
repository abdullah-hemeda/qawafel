'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { type Locale } from '@/lib/i18n';
import { reduced } from '../motion/Motion';

/**
 * Hero: one clear promise and two actions. Product art comes back here once the real photos are ready.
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
        .from(q('.hl__glow'), { scale: 0.7, opacity: 0, duration: 1.8 }, 0);
      if (window.__qIntroDone) tl.play();
      else window.addEventListener('qawafel:intro-done', () => tl.play(), { once: true });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="hl" aria-label={ar ? 'قوافل' : 'Qawafel'}>
      <div className="hl__glow" aria-hidden />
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
    </section>
  );
}
