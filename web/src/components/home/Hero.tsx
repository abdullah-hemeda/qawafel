'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { type Locale } from '@/lib/i18n';
import { finePointer, reduced } from '../motion/Motion';
import { Photo } from '../ui';

gsap.registerPlugin(ScrollTrigger);

/**
 * Pinned hero (CSS sticky + scrubbed timeline):
 * the photo opens from a window beside the headline to full screen, the headline lifts away,
 * then a second line lands on the sky side of the photo.
 */
export function Hero({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced()) { el.classList.add('is-static'); return; }
    const q = gsap.utils.selector(el);
    const mobile = matchMedia('(max-width: 760px)').matches;

    const ctx = gsap.context(() => {
      // Intro
      const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      intro
        .from(q('.hero__title .ln > span'), { yPercent: 110, duration: 1.4, stagger: 0.12 })
        .from(q('.hero__kicker'), { y: 20, opacity: 0, duration: 1 }, 0.1)
        .from(q('.hero__win-wrap'), { y: 80, opacity: 0, duration: 1.6 }, 0.15)
        .from(q('.hero__disc'), { scale: 0, rotate: -30, duration: 1.2, stagger: 0.1, ease: 'back.out(1.6)' }, 0.5)
        .from(q('.hero__corner > *'), { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.55)
        .from(q('.hero__scroll'), { opacity: 0, duration: 1 }, 1);

      if (window.__qIntroDone) intro.play();
      else window.addEventListener('qawafel:intro-done', () => intro.play(), { once: true });

      // Scroll
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
      });
      tl.to(q('.hero__win'), { '--t': '0%', '--r': '0%', '--b': '0%', '--l': '0%', '--rad': '0px', duration: 0.5, ease: 'power2.inOut' }, 0)
        .fromTo(q('.hero__img'), { scale: 1.18, yPercent: mobile ? 36 : 42 }, { scale: 1, yPercent: 0, duration: 0.5, ease: 'power2.inOut' }, 0)
        .to(q('.hero__head'), { yPercent: -60, opacity: 0, duration: 0.35, ease: 'power1.in' }, 0)
        .to(q('.hero__corner'), { y: 60, opacity: 0, duration: 0.25 }, 0)
        .to(q('.hero__scroll'), { opacity: 0, duration: 0.1 }, 0)
        .to(q('.hero__disc'), { y: (i) => -window.innerHeight * (0.5 + i * 0.15), x: (i) => (i - 1) * 120, rotate: (i) => (i - 1) * 40, opacity: 0, duration: 0.4, ease: 'power1.in' }, 0)
        .fromTo(q('.hero__scrim'), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.55)
        .fromTo(q('.hero__end > *'), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, stagger: 0.05, ease: 'power2.out' }, 0.6)
        .to({}, { duration: 0.15 });
    }, el);

    // Pointer parallax on desktop
    const off: (() => void)[] = [];
    if (finePointer() && !mobile) {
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

  return (
    <section ref={root} className="hero" aria-label={ar ? 'قوافل' : 'Qawafel'}>
      <div className="hero__stage">
        <div className="hero__head">
          <p className="hero__kicker">{ar ? 'تمر  |  عسل  |  زيت زيتون' : 'Dates  |  Honey  |  Olive oil'}</p>
          <h1 className="hero__title">
            <span className="ln"><span>{ar ? 'خيرات الواحة،' : 'The oasis harvest,'}</span></span>
            <span className="ln"><span>{ar ? 'لحد باب بيتك.' : 'to your door.'}</span></span>
          </h1>
        </div>

        <div className="hero__win-wrap">
          <div className="hero__win">
            <div className="hero__img" data-depth="-14">
              <Photo name="hero" cover priority sizes="100vw" alt={ar ? 'الدليل ماشي في الصحرا بالجمل وعليه سلال التمر' : 'The guide walking his camel, laden with baskets of dates, across the dunes'} />
            </div>
            <div className="hero__scrim" />
            <div className="hero__end">
              <p className="kicker">{ar ? 'من سيوة وسيناء' : 'From Siwa and Sinai'}</p>
              <p className="hero__end-title">{ar ? 'كل تمرة، بنختارها بإيدينا.' : 'Every date, picked by hand.'}</p>
              <Link href={`/${locale}/shop`} className="btn btn--primary btn--l" data-magnetic>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
            </div>
          </div>
        </div>

        <div className="hero__disc hero__disc--1" data-depth="40"><Photo name="dates" alt="" sizes="180px" /></div>
        <div className="hero__disc hero__disc--2" data-depth="-28"><Photo name="honey" alt="" sizes="140px" /></div>
        <div className="hero__disc hero__disc--3" data-depth="22"><Photo name="oil" alt="" sizes="160px" /></div>

        <div className="hero__corner">
          <p>{ar ? 'بنختار كل تمرة وكل برطمان بنفسنا من أصحابها في سيوة وسيناء، ونوصّلهم لك طازة.' : 'We pick every date and every jar ourselves, from the growers in Siwa and Sinai, and bring them to you fresh.'}</p>
          <div className="hero__ctas">
            <Link href={`/${locale}/shop`} className="btn btn--primary btn--l" data-magnetic>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
            <Link href={`/${locale}/box`} className="btn btn--secondary btn--l" data-magnetic>{ar ? 'اعمل صندوقك' : 'Build a box'}</Link>
          </div>
          <ul className="hero__trust">
            <li>{ar ? 'الدفع عند الاستلام' : 'Cash on delivery'}</li>
            <li>{ar ? 'شحن لكل المحافظات' : 'Delivery across Egypt'}</li>
          </ul>
        </div>

        <div className="hero__scroll" aria-hidden><span />{ar ? 'انزل' : 'Scroll'}</div>
      </div>
    </section>
  );
}
