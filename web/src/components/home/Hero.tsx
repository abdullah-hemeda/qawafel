'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { categories, fromPrice, inCategory, type CategoryId } from '@/lib/catalog';
import { money, type Locale } from '@/lib/i18n';
import { finePointer, reduced } from '../motion/Motion';
import { Photo } from '../ui';

const SLIDES: { id: CategoryId; bg: string; ring: string; word: { ar: string; en: string } }[] = [
  { id: 'dates', bg: '#F2DCC2', ring: '#E6BF95', word: { ar: 'التمر', en: 'dates' } },
  { id: 'honey', bg: '#F8E2B4', ring: '#F0C470', word: { ar: 'العسل', en: 'honey' } },
  { id: 'oil', bg: '#DFE7D3', ring: '#BCCDA9', word: { ar: 'الزيت', en: 'olive oil' } },
];
const DURATION = 5200;

/**
 * Product hero: one category at a time on its own colour. The product sits isolated (cut out),
 * the headline word changes with it, and small tabs at the bottom show the countdown to the next one.
 */
export function Hero({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const root = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const first = useRef(true);

  // Intro (after the curtain on first visit)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) { setReady(true); return; }
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' }, onComplete: () => setReady(true) });
      tl.from(q('.hx__title .ln > span'), { yPercent: 115, duration: 1.3, stagger: 0.1 })
        .from(q('.hx__kicker, .hx__sub, .hx__ctas, .hx__trust'), { y: 24, opacity: 0, duration: 1, stagger: 0.07 }, 0.25)
        .from(q('.hx__ring'), { scale: 0.4, opacity: 0, duration: 1.6 }, 0.1)
        .from(q('.hx__item.is-on .hx__prod'), { y: 120, scale: 0.7, rotate: -8, opacity: 0, duration: 1.5 }, 0.2)
        .from(q('.hx__tab'), { y: 30, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.5);
      if (window.__qIntroDone) tl.play();
      else window.addEventListener('qawafel:intro-done', () => tl.play(), { once: true });

      // Gentle scroll parallax (no pinning)
      gsap.to(q('.hx__stage'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(q('.hx__copy'), { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } });
    }, el);

    // Pointer depth on the product
    const off: (() => void)[] = [];
    if (finePointer()) {
      const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]')).map((n) => ({
        d: parseFloat(n.dataset.depth || '0'),
        x: gsap.quickTo(n, 'x', { duration: 1.2, ease: 'power3' }),
        y: gsap.quickTo(n, 'y', { duration: 1.2, ease: 'power3' }),
      }));
      const move = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        layers.forEach((l) => { l.x(nx * l.d); l.y(ny * l.d); });
      };
      el.addEventListener('pointermove', move);
      off.push(() => el.removeEventListener('pointermove', move));
    }
    return () => { off.forEach((f) => f()); ctx.revert(); };
  }, []);

  // Autoplay
  useEffect(() => {
    if (!ready || paused || reduced()) return;
    const id = setTimeout(() => setCur((c) => (c + 1) % SLIDES.length), DURATION);
    return () => clearTimeout(id);
  }, [cur, paused, ready]);

  // Slide change animation
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = root.current;
    if (!el || reduced()) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      gsap.fromTo(q('.hx__item.is-on .hx__prod'), { y: 90, scale: 0.75, rotate: -10, opacity: 0 }, { y: 0, scale: 1, rotate: 0, opacity: 1, duration: 1.2, ease: 'expo.out' });
      gsap.fromTo(q('.hx__item.is-on .hx__tag'), { scale: 0, rotate: -20 }, { scale: 1, rotate: -6, duration: 0.8, delay: 0.35, ease: 'back.out(2)' });
      gsap.fromTo(q('.hx__word.is-on'), { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' });
      gsap.fromTo(q('.hx__ring'), { scale: 0.85 }, { scale: 1, duration: 1.2, ease: 'expo.out' });
    }, el);
    return () => ctx.revert();
  }, [cur, ar]);

  const s = SLIDES[cur];
  return (
    <section
      ref={root}
      className="hx"
      style={{ ['--hx-bg' as string]: s.bg, ['--hx-ring' as string]: s.ring, ['--dur' as string]: `${DURATION}ms` }}
      aria-label={ar ? 'قوافل' : 'Qawafel'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hx__inner container">
        <div className="hx__copy">
          <p className="hx__kicker">{ar ? 'تمر  |  عسل  |  زيت زيتون' : 'Dates  |  Honey  |  Olive oil'}</p>
          <h1 className="hx__title">
            <span className="ln"><span>
              {ar ? 'أطيب ' : 'The finest '}
              <span className="hx__words" aria-live="polite">
                {SLIDES.map((x, i) => (
                  <span key={x.id} className={`hx__word ${i === cur ? 'is-on' : ''}`} aria-hidden={i !== cur}>{x.word[locale]}{ar ? '،' : ','}</span>
                ))}
              </span>
            </span></span>
            <span className="ln"><span>{ar ? 'لحد باب بيتك.' : 'to your door.'}</span></span>
          </h1>
          <p className="hx__sub">
            {ar ? 'بنختار كل حبة وكل برطمان بنفسنا، ونوصّلهم لحد عندك طازة خلال ١ إلى ٦ أيام.' : 'We pick every date and every jar ourselves, and deliver them fresh in 1 to 6 days.'}
          </p>
          <div className="hx__ctas">
            <Link href={`/${locale}/shop?c=${s.id}`} className="btn btn--primary btn--l" data-magnetic>
              {ar ? `تسوّق ${s.word.ar}` : `Shop ${s.word.en}`}
            </Link>
            <Link href={`/${locale}/box`} className="btn btn--secondary btn--l" data-magnetic>{ar ? 'اعمل صندوقك' : 'Build a box'}</Link>
          </div>
          <ul className="hx__trust">
            <li>{ar ? 'الدفع عند الاستلام' : 'Cash on delivery'}</li>
            <li>{ar ? 'شحن لكل المحافظات' : 'Delivery across Egypt'}</li>
          </ul>
        </div>

        <div className="hx__stage" aria-hidden>
          <div className="hx__ring" data-depth="-12" />
          {SLIDES.map((x, i) => {
            const min = Math.min(...inCategory(x.id).map(fromPrice));
            return (
              <div key={x.id} className={`hx__item ${i === cur ? 'is-on' : ''}`}>
                <div className="hx__prod" data-depth="26">
                  <Photo name={`cut-${x.id}`} alt="" sizes="(max-width: 860px) 80vw, 560px" priority={i === 0} />
                </div>
                <div className="hx__shadow" />
                <div className="hx__tag" data-depth="40">
                  <span className="caption">{ar ? 'يبدأ من' : 'From'}</span>
                  <strong>{money(min, locale)}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="hx__tabs container" role="tablist" aria-label={ar ? 'الأقسام' : 'Categories'}>
        {SLIDES.map((x, i) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={i === cur}
            className={`hx__tab ${i === cur ? 'is-on' : ''} ${i === cur && ready && !paused ? 'is-run' : ''}`}
            onClick={() => setCur(i)}
          >
            <Photo name={`cut-${x.id}`} alt="" sizes="64px" className="hx__tab-img" />
            <span className="hx__tab-txt">
              <strong>{categories.find((c) => c.id === x.id)!.name[locale]}</strong>
              <span className="hx__bar"><i /></span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
