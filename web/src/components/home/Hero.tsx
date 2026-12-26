'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { type Locale } from '@/lib/i18n';
import { reduced } from '../motion/Motion';
import { Say } from '../ui';

/* Scene art, in its own pixel sizes (all cut-outs). */
const MAN = { w: 601, h: 1100 };
const CAMEL = { w: 459, h: 463 };
const PRESENT = { w: 685, h: 1100 };
/* Props along the road, in "track units" (1 unit = 1px on a 900px tall stage). */
const PERIOD = 3300;
const PROPS = [
  { src: 'palms', x: 0, h: 430, w: 1484 / 1006 },
  { src: 'bees', x: 1150, h: 210, w: 1512 / 665 },
  { src: 'olives', x: 2150, h: 380, w: 1511 / 989 },
];
const MAN_SEQ = [0, 1, 2, 1];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * Hero: the guide walks his caravan from the farms to the market.
 * The road loops while the page rests; scrolling carries the caravan to the souq gate,
 * where it stops and the guide turns to greet the visitor.
 */
export function Hero({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const root = useRef<HTMLElement>(null);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends HTMLElement>(s: string) => Array.from(el.querySelectorAll<T>(s));
    const stage = el.querySelector<HTMLElement>('.cv__stage')!;
    const far = el.querySelector<HTMLElement>('.cv__far')!;
    const mid = el.querySelector<HTMLElement>('.cv__mid')!;
    const ground = el.querySelector<HTMLElement>('.cv__ground')!;
    const props = el.querySelector<HTMLElement>('.cv__props')!;
    const souq = el.querySelector<HTMLElement>('.cv__souq')!;
    const walker = el.querySelector<HTMLElement>('.cv__man')!;
    const man = q<HTMLImageElement>('.cv__man img[data-f]');
    const camels = q<HTMLElement>('.cv__camel');
    const caravan = el.querySelector<HTMLElement>('.cv__caravan')!;

    // Intro for the words.
    const sel = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from(sel('.cv__title .ln > span'), { yPercent: 110, duration: 1.2, stagger: 0.08 })
        .from(sel('.cv__kicker, .cv__sub, .cv__ctas'), { y: 18, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.2)
        .from(caravan, { xPercent: ar ? 40 : -40, opacity: 0, duration: 1.8, ease: 'power3.out' }, 0);
      if (reduced() || window.__qIntroDone) tl.play();
      else window.addEventListener('qawafel:intro-done', () => tl.play(), { once: true });
    }, el);

    if (reduced()) { setArrived(true); el.classList.add('is-still'); return () => ctx.revert(); }

    let H = 900, Wd = 1440, tFar = 0, tMid = 0, tGround = 0, souqW = 0, front = 0;
    const measure = () => {
      H = stage.clientHeight; Wd = stage.clientWidth;
      tFar = far.clientHeight * (2400 / 420); tMid = mid.clientHeight * (2400 / 380); tGround = ground.clientHeight * (2400 / 300);
      souqW = souq.offsetWidth;
      front = caravan.offsetLeft; // the guide leads on the scene's left edge (scene coords, before any mirroring)
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(stage);

    let x = 0, last = performance.now(), raf = 0, on = true, scrollY = window.scrollY, boost = 0, wasArrived = false;
    const progress = () => {
      const r = el.getBoundingClientRect();
      const run = el.offsetHeight - H;
      return run > 0 ? clamp(-r.top / run) : 0;
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const p = progress();
      const go = 1 - smooth(0.72, 0.97, p); // the caravan slows down at the gate
      const sy = window.scrollY; boost += (sy - scrollY) * 0.5 * go; scrollY = sy;
      const v = 70 * (H / 900) * go;
      const step = v * dt + boost * 0.18; boost *= 0.82;
      x += step;
      const s = H / 900;
      const mod = (val: number, m: number) => ((val % m) + m) % m;
      far.style.transform = `translate3d(${mod(x * 0.12, tFar) - tFar}px,0,0)`;
      mid.style.transform = `translate3d(${mod(x * 0.32, tMid) - tMid}px,0,0)`;
      ground.style.transform = `translate3d(${mod(x, tGround) - tGround}px,0,0)`;
      props.style.transform = `translate3d(${mod(x * 0.9, PERIOD * s) - PERIOD * s}px,0,0)`;
      // The souq slides in from the far side and stops right in front of the guide.
      const a = smooth(0.3, 0.97, p);
      const sx = -souqW - 60 + a * (front - souqW * 0.62 + souqW + 60);
      souq.style.transform = `translate3d(${sx}px,0,0)`;
      // Walk cycle: frames follow distance walked, so feet keep pace with the road.
      const ph = x / (46 * s);
      const fi = MAN_SEQ[Math.floor(mod(ph, 4))];
      const moving = go > 0.04;
      man.forEach((img, i) => { img.style.opacity = moving && i === fi ? '1' : moving ? '0' : i === 0 ? '1' : '0'; });
      walker.style.transform = moving ? `translate3d(0,${-Math.abs(Math.sin(ph * Math.PI / 2)) * 7 * s}px,0)` : 'none';
      camels.forEach((c, k) => {
        const imgs = c.querySelectorAll<HTMLImageElement>('img');
        const cf = Math.floor(mod(ph * 0.82 + k * 1.7, 4));
        imgs.forEach((img, i) => { img.style.opacity = (moving ? i === cf : i === 0) ? '1' : '0'; });
        c.style.transform = moving ? `translate3d(0,${-Math.abs(Math.sin((ph * 0.82 + k * 1.7) * Math.PI / 2)) * 5 * s}px,0)` : 'none';
      });
      const now2 = !moving && p > 0.9;
      if (now2 !== wasArrived) { wasArrived = now2; setArrived(now2); }
      raf = on ? requestAnimationFrame(tick) : 0;
    };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !document.hidden;
      if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(el);
    const vis = () => { on = !document.hidden; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', vis);
    return () => { ctx.revert(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [ar]);

  const prop = (pp: (typeof PROPS)[number], off: number) => (
    <img key={pp.src + off} src={`/img/scene/${pp.src}.webp`} alt="" className={`cv__prop cv__prop--${pp.src}`} style={{ ['--x' as string]: pp.x + off, ['--h' as string]: pp.h, aspectRatio: `${pp.w}` }} loading="eager" decoding="async" />
  );

  return (
    <section ref={root} className={`cv${arrived ? ' is-arrived' : ''}`} aria-label={ar ? 'قوافل' : 'Qawafel'}>
      <div className="cv__stage">
        <div className="cv__sky" aria-hidden><span className="cv__sun" /></div>
        <div className="cv__scene" aria-hidden>
          <div className="cv__layer cv__far" />
          <div className="cv__layer cv__mid" />
          <div className="cv__props">{[0, PERIOD].flatMap((off) => PROPS.map((pp) => prop(pp, off)))}</div>
          <img className="cv__souq" src="/img/scene/souq.webp" alt="" width={1522} height={951} decoding="async" />
          <div className="cv__layer cv__ground" />
          <div className="cv__caravan">
            <div className="cv__man" style={{ aspectRatio: `${MAN.w} / ${MAN.h}` }}>
              {[0, 1, 2].map((i) => <img key={i} data-f={i} src={`/img/scene/man-${i}.webp`} alt="" width={MAN.w} height={MAN.h} fetchPriority={i === 0 ? 'high' : 'auto'} style={{ opacity: i === 0 ? 1 : 0 }} />)}
              <img className="cv__present" src="/img/scene/present.webp" alt="" width={PRESENT.w} height={PRESENT.h} decoding="async" />
            </div>
            {[0, 1].map((k) => (
              <div key={k} className="cv__camel" style={{ aspectRatio: `${CAMEL.w} / ${CAMEL.h}` }}>
                {[0, 1, 2, 3].map((i) => <img key={i} src={`/img/scene/camel-${i}.webp`} alt="" width={CAMEL.w} height={CAMEL.h} style={{ opacity: i === 0 ? 1 : 0 }} />)}
              </div>
            ))}
          </div>
        </div>

        <div className="cv__copy container">
          <p className="cv__kicker">{ar ? 'تمر  |  عسل  |  زيت زيتون' : 'Dates  |  Honey  |  Olive oil'}</p>
          <h1 className="cv__title">
            <span className="ln"><span>{ar ? 'من النخل والمناحل والمعاصر،' : 'From palms, hives and presses,'}</span></span>
            <span className="ln"><span>{ar ? <>لحد <em>باب بيتك.</em></> : <>right to <em>your door.</em></>}</span></span>
          </h1>
          <p className="cv__sub">{ar ? 'قافلتنا بتلف على المزارع، تختار أطيب تمر وعسل وزيت، وتوصّلهم طازة لكل المحافظات.' : 'Our caravan goes farm to farm, picks the finest dates, honey and oil, and brings them fresh to every governorate.'}</p>
          <div className="cv__ctas">
            <Link href={`/${locale}/shop`} className="btn btn--primary btn--l" data-magnetic>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
            <Link href={`/${locale}/box`} className="btn btn--secondary btn--l" data-magnetic>{ar ? 'اعمل صندوقك' : 'Build a box'}</Link>
          </div>
        </div>

        <Say className="cv__say" tail="start" who={ar ? 'دليل قوافل' : 'Qawafel guide'}>
          <p>{ar ? 'وصلنا السوق! اتفضل، كل اللي جبناه من المزارع مستنيك جوه.' : 'Here we are! Everything we brought from the farms is waiting inside.'}</p>
        </Say>

        <span className="cv__hint" aria-hidden>{ar ? 'انزل وكمّل الرحلة' : 'Scroll to finish the trip'}</span>
      </div>
    </section>
  );
}
