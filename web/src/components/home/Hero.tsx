'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { type Locale } from '@/lib/i18n';
import { finePointer, reduced } from '../motion/Motion';
import { Photo } from '../ui';

/**
 * Hero: one promise, two actions, and the guide welcoming you. Flat background, nothing decorative.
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
        .from(q('.hl__kicker, .hl__sub, .hl__ctas, .hl__trust'), { y: 18, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.2)
        .from(q('.hl__guide'), { yPercent: 18, opacity: 0, duration: 1.4 }, 0.1);
      if (window.__qIntroDone) tl.play();
      else window.addEventListener('qawafel:intro-done', () => tl.play(), { once: true });
    }, el);

    // The guide leans a touch towards the pointer.
    let off = () => {};
    const g = el.querySelector<HTMLElement>('.hl__guide-in');
    if (g && finePointer()) {
      const rx = gsap.quickTo(g, 'rotate', { duration: 1.2, ease: 'power3' });
      const x = gsap.quickTo(g, 'x', { duration: 1.2, ease: 'power3' });
      const move = (e: PointerEvent) => { const n = e.clientX / innerWidth - 0.5; rx(n * 3); x(n * 14); };
      el.addEventListener('pointermove', move);
      off = () => el.removeEventListener('pointermove', move);
    }
    return () => { off(); ctx.revert(); };
  }, []);

  return (
    <section ref={root} className="hl" aria-label={ar ? 'قوافل' : 'Qawafel'}>
      <div className="hl__in container">
        <div className="hl__copy">
          <p className="hl__kicker">{ar ? 'تمر  |  عسل  |  زيت زيتون' : 'Dates  |  Honey  |  Olive oil'}</p>
          <h1 className="hl__title">
            <span className="ln"><span>{ar ? 'أطيب التمر والعسل' : 'The finest dates,'}</span></span>
            <span className="ln"><span>{ar ? 'والزيت، لحد' : 'honey and oil,'}</span></span>
            <span className="ln"><span>{ar ? <em>باب بيتك.</em> : <>right to <em>your door.</em></>}</span></span>
          </h1>
          <p className="hl__sub">{ar ? 'بنختار كل حبة وكل برطمان بنفسنا، ونوصّلهم طازة لكل المحافظات.' : 'We pick every date and every jar ourselves, and deliver them fresh across Egypt.'}</p>
          <div className="hl__ctas">
            <Link href={`/${locale}/shop`} className="btn btn--primary btn--l" data-magnetic>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
            <Link href={`/${locale}/box`} className="btn btn--secondary btn--l" data-magnetic>{ar ? 'اعمل صندوقك' : 'Build a box'}</Link>
          </div>
          <p className="hl__trust">{ar ? 'الدفع عند الاستلام  |  شحن لكل المحافظات  |  لو معجبكش رجّعه' : 'Pay on delivery  |  Ships across Egypt  |  Easy returns'}</p>
        </div>
        <div className="hl__guide" aria-hidden>
          <div className="hl__guide-in">
            <Photo name="guide-q-wave" alt="" priority sizes="(max-width: 860px) 50vw, 420px" />
          </div>
        </div>
      </div>
    </section>
  );
}
