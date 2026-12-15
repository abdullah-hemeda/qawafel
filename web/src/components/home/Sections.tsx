'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { CATEGORY_META, categories, fromPrice, inCategory, products, type CategoryId, type Product } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';
import { FREE_SHIPPING_FROM } from '@/lib/shipping';
import { lenis, reduced } from '../motion/Motion';
import { ProductCard } from '../ProductCard';
import { Photo } from '../ui';

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/* Marquee: drifts on its own (not tied to scroll); slows down under the pointer */
export function Marquee({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el || reduced()) return;
    const rtl = document.dir === 'rtl';
    const tw = gsap.to(el, { xPercent: rtl ? 50 : -50, duration: 38, ease: 'none', repeat: -1 });
    const slow = () => gsap.to(tw, { timeScale: 0.2, duration: 0.8, ease: 'power2.out', overwrite: true });
    const fast = () => gsap.to(tw, { timeScale: 1, duration: 0.8, ease: 'power2.inOut', overwrite: true });
    const host = el.parentElement!;
    host.addEventListener('pointerenter', slow);
    host.addEventListener('pointerleave', fast);
    return () => { tw.kill(); host.removeEventListener('pointerenter', slow); host.removeEventListener('pointerleave', fast); };
  }, []);
  return (
    <div className="marquee" aria-label={items.join('، ')}>
      <div className="marquee__track" ref={track} aria-hidden>
        {[0, 1].map((k) => (
          <div key={k} className="marquee__set">
            {items.map((m, i) => (
              <Fragment key={i}>
                <span className={i % 2 ? 'is-alt' : ''}>{m}</span>
                <svg width="22" height="22" viewBox="0 0 20 20"><path d="M10 1 19 10 10 19 1 10Z" fill="var(--amber)" /></svg>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Manifesto: words light up as you scroll; small photos sit inside the sentence */
type Piece = string | { img: string };
export function Manifesto({ pieces, kicker }: { pieces: Piece[]; kicker: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 72%', once: true } });
      tl.fromTo(el.querySelectorAll('.mf__w'), { opacity: 0.14 }, { opacity: 1, duration: 0.5, stagger: 0.045, ease: 'power1.out' }, 0)
        .fromTo(el.querySelectorAll('.mf__pic'), { scale: 0, rotate: -12 }, { scale: 1, rotate: 0, duration: 0.8, stagger: 0.35, ease: 'back.out(2)' }, 0.2);
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} className="manifesto container">
      <p className="kicker">{kicker}</p>
      <div className="mf">
        {pieces.map((p, i) =>
          typeof p === 'string' ? (
            p.split(' ').map((w, j) => <span key={`${i}-${j}`} className="mf__w">{w} </span>)
          ) : (
            <span key={i} className="mf__pic"><Photo name={p.img} alt="" sizes="120px" /></span>
          ),
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Category panels: hover/focus grows a panel (desktop); swipe row on mobile */
export function CategoryPanels({ locale }: { locale: Locale }) {
  const [on, setOn] = useState<CategoryId>('dates');
  const ar = locale === 'ar';
  return (
    <div className="cats" onMouseLeave={() => undefined}>
      {categories.map((c, i) => {
        const m = CATEGORY_META[c.id];
        const min = Math.min(...inCategory(c.id).map(fromPrice));
        return (
          <Link
            key={c.id}
            href={`/${locale}/shop?c=${c.id}`}
            className={`cat ${on === c.id ? 'is-on' : ''}`}
            style={{ ['--tint' as string]: m.tint, ['--dot' as string]: m.color }}
            data-cursor={ar ? 'تسوّق' : 'Shop'}
            onMouseEnter={() => setOn(c.id)}
            onFocus={() => setOn(c.id)}
          >
            <span className="cat__n">{num(i + 1, locale).padStart(2, ar ? '٠' : '0')}</span>
            <span className="cat__img"><Photo name={`cut-${c.id}`} alt="" sizes="(max-width: 760px) 70vw, 460px" /></span>
            <span className="cat__body">
              <span className="cat__title">{c.name[locale]}</span>
              <span className="cat__meta">{m.count[locale]}  |  {m.line[locale]}</span>
              <span className="cat__go">
                <span>{ar ? `يبدأ من ${money(min, locale)}` : `From ${money(min, locale)}`}</span>
                <span className="cat__arrow" aria-hidden><Arrow ar={ar} /></span>
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Bestsellers: a native horizontal rail (swipe, trackpad, or the arrows). No scroll-jacking. */
export function BestRail({ locale, title, kicker }: { locale: Locale; title: string; kicker: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const best = products.filter((p) => p.best);
  const ar = locale === 'ar';
  useEffect(() => {
    const r = rail.current;
    if (!r) return;
    const upd = () => {
      const max = r.scrollWidth - r.clientWidth;
      const p = max > 0 ? Math.abs(r.scrollLeft) / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${0.08 + p * 0.92})`;
    };
    upd();
    r.addEventListener('scroll', upd, { passive: true });
    return () => r.removeEventListener('scroll', upd);
  }, []);
  const nudge = (d: 1 | -1) => {
    const r = rail.current;
    if (!r) return;
    const step = (r.querySelector('.rail__item') as HTMLElement | null)?.offsetWidth ?? 320;
    r.scrollBy({ left: d * (step + 20) * 2 * (ar ? -1 : 1), behavior: 'smooth' });
  };
  return (
    <section className="rail">
      <div className="container rail__head">
        <div>
          <p className="kicker">{kicker}</p>
          <h2 className="h1">{title}</h2>
        </div>
        <div className="rail__ctrl">
          <div className="rail__bar" aria-hidden><span ref={bar} /></div>
          <button type="button" className="rail__btn" onClick={() => nudge(-1)} aria-label={ar ? 'السابق' : 'Previous'}><Arrow ar={!ar} /></button>
          <button type="button" className="rail__btn" onClick={() => nudge(1)} aria-label={ar ? 'التالي' : 'Next'}><Arrow ar={ar} /></button>
        </div>
      </div>
      <div className="rail__view" ref={rail}>
        <div className="rail__track">
          {best.map((p) => (
            <div key={p.slug} className="rail__item"><ProductCard p={p} locale={locale} sizes="320px" /></div>
          ))}
          <Link href={`/${locale}/shop`} className="rail__more" data-cursor={ar ? 'الكل' : 'All'}>
            <span className="h2">{ar ? 'شوف كل المنتجات' : 'See all products'}</span>
            <span className="cat__arrow" aria-hidden><Arrow ar={ar} /></span>
            <span className="caption">{ar ? `${num(products.length, locale)} منتج` : `${products.length} products`}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Box promo: jars drop into the box as the section scrolls in */
export function BoxFill({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLElement>(null);
  const ar = locale === 'ar';
  const pick: Product[] = ['dates-medjool', 'honey-sidr', 'oil-extra-virgin', 'dates-ajwa', 'honey-barseem', 'dates-sukkari-rutab'].map((s) => products.find((p) => p.slug === s)!);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.bf__box') ?? el, start: 'top 80%', once: true } });
      tl.from(el.querySelectorAll('.bf__jar'), { yPercent: -220, rotate: (i) => (i % 2 ? 16 : -16), opacity: 0, duration: 0.75, stagger: 0.14, ease: 'bounce.out' })
        .from(el.querySelector('.bf__ribbon'), { scaleX: 0, duration: 0.6, ease: 'power3.out' }, '>-0.2')
        .from(el.querySelector('.bf__tag'), { scale: 0, rotate: -20, duration: 0.7, ease: 'back.out(2.2)' }, '<0.15');
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} className="bf container">
      <div className="bf__card">
        <div className="bf__copy">
          <p className="kicker" style={{ color: 'var(--amber)' }}>{ar ? 'هدية أو ليك' : 'A gift, or for you'}</p>
          <h2 className="display-l">{ar ? 'اعمل صندوقك، واملاه باللي تحبه.' : 'Build a box, fill it your way.'}</h2>
          <p>{ar ? 'اختار ٤ أو ٦ أو ٩ علب من التمر والعسل والزيت، واكتب رسالتك على كارت الإهداء. الصندوق الكبير عليه خصم ١٠٪.' : 'Choose 4, 6 or 9 jars of dates, honey and oil, and write your note on the gift card. The large box is 10% off.'}</p>
          <Link href={`/${locale}/box`} className="btn btn--amber btn--l" data-magnetic>{ar ? 'ابدأ صندوقك' : 'Start your box'}</Link>
        </div>
        <div className="bf__box" aria-hidden>
          <div className="bf__grid">
            {pick.map((p, i) => (
              <div key={i} className="bf__slot" style={{ ['--shade' as string]: p.shade }}>
                <div className="bf__jar"><Photo name={p.image} alt="" sizes="140px" /><span>{p.name[locale]}</span></div>
              </div>
            ))}
          </div>
          <div className="bf__ribbon" />
          <div className="bf__tag">{ar ? 'خصم ١٠٪' : '10% off'}</div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Story: steps advance on their own while the section is on screen; each step can be picked. */
export function Story({ locale, steps }: { locale: Locale; steps: { h: string; p: string; img: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  const [live, setLive] = useState(false);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!live || hold || reduced()) return;
    const id = setTimeout(() => setCur((c) => (c + 1) % steps.length), 3800);
    return () => clearTimeout(id);
  }, [live, hold, cur, steps.length]);
  return (
    <section ref={ref} className={`story ${live && !hold ? 'is-live' : ''}`} id="story" style={{ ['--n' as string]: steps.length, ['--p' as string]: steps.length > 1 ? cur / (steps.length - 1) : 1 }} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="story__stage container">
        <div className="story__pics">
          {steps.map((s, i) => (
            <Photo key={s.img} name={s.img} alt="" className={`story__pic ${i === cur ? 'is-on' : ''}`} sizes="(max-width: 860px) 90vw, 560px" />
          ))}
        </div>
        <div className="story__copy">
          <p className="kicker">{locale === 'ar' ? 'حكايتنا' : 'Our story'}</p>
          <h2 className="h1">{locale === 'ar' ? 'إزاي بنختار؟' : 'How we choose'}</h2>
          <div className="story__steps">
            <div className="story__line" aria-hidden><span /></div>
            {steps.map((s, i) => (
              <button type="button" key={s.h} className={`story__step ${i === cur ? 'is-on' : ''} ${i < cur ? 'is-done' : ''}`} onClick={() => setCur(i)} aria-pressed={i === cur}>
                <span className="story__n">{num(i + 1, locale)}</span>
                <span className="story__txt">
                  <span className="story__h">{s.h}</span>
                  <span className="story__p">{s.p}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Promise strip with counting numbers */
export function Promise({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const ar = locale === 'ar';
  const items: [number, string, string][] = ar
    ? [[27, '', 'محافظة بنوصلها'], [16, '', 'نوع تمر وعسل وزيت'], [FREE_SHIPPING_FROM, ' ج.م', 'وفوق كده الشحن مجاني'], [0, '', 'تدفع لما الطلب يوصلك']]
    : [[27, '', 'governorates we deliver to'], [16, '', 'kinds of dates, honey and oil'], [FREE_SHIPPING_FROM, ' EGP', 'and delivery is free'], [0, '', 'pay when it arrives']];
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('[data-to]'));
    const fmt = (n: number) => num(Math.round(n), locale);
    if (reduced()) { nodes.forEach((n) => (n.textContent = fmt(+n.dataset.to!))); return; }
    const ctx = gsap.context(() => {
      nodes.forEach((n) => {
        const o = { v: 0 };
        gsap.to(o, { v: +n.dataset.to!, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 80%', once: true }, onUpdate: () => (n.textContent = fmt(o.v)) });
      });
    }, el);
    return () => ctx.revert();
  }, [locale]);
  return (
    <div ref={ref} className="promise container">
      {items.map(([n, suf, label], i) => (
        <div key={i} className="promise__item">
          <span className="promise__n">
            {n === 0 ? (ar ? 'كاش' : 'Cash') : <><span data-to={n}>{num(0, locale)}</span>{suf}</>}
          </span>
          <span className="caption">{label}</span>
        </div>
      ))}
    </div>
  );
}

function Arrow({ ar }: { ar: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" style={{ transform: ar ? 'scaleX(-1)' : undefined }}>
      <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
