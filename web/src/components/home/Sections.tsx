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
/* Marquee: base drift + speed from scroll velocity, flips with direction */
export function Marquee({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el || reduced()) return;
    const rtl = document.dir === 'rtl' ? 1 : -1;
    let x = 0, dir = 1;
    const tick = () => {
      const v = lenis?.velocity ?? 0;
      if (v > 0.5) dir = 1; else if (v < -0.5) dir = -1;
      x += (0.6 + Math.min(Math.abs(v) * 0.35, 12)) * dir * rtl;
      const half = el.scrollWidth / 2;
      if (x < -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return (
    <div className="marquee" aria-label={items.join('، ')}>
      <div className="marquee__track" ref={track} aria-hidden>
        {[0, 1].map((k) => (
          <div key={k} className="marquee__set">
            {items.map((m, i) => (
              <Fragment key={i}>
                <span className={i % 2 ? 'is-outline' : ''}>{m}</span>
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
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 55%', scrub: 0.4 } });
      tl.fromTo(el.querySelectorAll('.mf__w'), { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none' }, 0)
        .fromTo(el.querySelectorAll('.mf__pic'), { scale: 0, rotate: -12 }, { scale: 1, rotate: 0, stagger: 0.8, ease: 'back.out(2)' }, 0.3);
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
            <span className="cat__img"><Photo name={c.id} alt="" sizes="(max-width: 760px) 80vw, 520px" /></span>
            <span className="cat__body">
              <span className="cat__title">{c.name[locale]}</span>
              <span className="cat__meta">{m.count[locale]}  |  {m.line[locale]}</span>
              <span className="cat__go">
                <span>{ar ? `يبدأ من ${money(min, locale)}` : `From ${money(min, locale)}`}</span>
                <span className="cat__arrow" aria-hidden>{ar ? '←' : '→'}</span>
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Explore the dates: one strip open at a time, smooth flex growth */
export function ExploreDates({ locale }: { locale: Locale }) {
  const list = inCategory('dates');
  const [open, setOpen] = useState(list.findIndex((p) => p.id === 'medjool'));
  const ar = locale === 'ar';
  return (
    <div className="explore" role="tablist" aria-label={ar ? 'أنواع التمر' : 'Kinds of dates'}>
      {list.map((p, i) => {
        const isOpen = i === open;
        return (
          <div key={p.slug} className={`xp ${isOpen ? 'is-open' : ''}`} style={{ ['--shade' as string]: p.shade }}>
            <button className="xp__tab" role="tab" aria-selected={isOpen} aria-controls={`xp-${p.id}`} onClick={() => setOpen(i)} onMouseEnter={() => matchMedia('(hover: hover)').matches && setOpen(i)}>
              <span className="xp__dot" />
              <span className="xp__label">{p.name[locale]}</span>
            </button>
            <div className="xp__panel" id={`xp-${p.id}`} role="tabpanel" aria-hidden={!isOpen}>
              <div className="xp__inner">
                <Photo name={p.image} alt={p.name[locale]} className="xp__photo" sizes="(max-width: 860px) 80vw, 340px" />
                <div className="xp__text">
                  <p className="kicker">{p.origin[locale]}</p>
                  <h3 className="h2">{p.name[locale]}</h3>
                  <p className="xp__taste">{p.taste[locale]}</p>
                  <p className="price">{ar ? `من ${money(fromPrice(p), locale)}` : `From ${money(fromPrice(p), locale)}`}</p>
                  <Link href={`/${locale}/shop/${p.slug}`} className="btn btn--primary" tabIndex={isOpen ? 0 : -1}>{ar ? 'شوفه' : 'View'}</Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bestsellers: vertical scroll drives a horizontal rail (desktop). Native swipe on mobile. */
export function BestRail({ locale, title, kicker }: { locale: Locale; title: string; kicker: string }) {
  const ref = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const best = products.filter((p) => p.best);
  const ar = locale === 'ar';
  useEffect(() => {
    const el = ref.current, r = rail.current;
    if (!el || !r || reduced() || matchMedia('(max-width: 860px)').matches) return;
    const ctx = gsap.context(() => {
      const dist = () => Math.max(0, r.scrollWidth - r.clientWidth);
      el.style.height = `calc(100vh + ${dist()}px)`;
      gsap.to(r.querySelector('.rail__track'), {
        x: () => (document.dir === 'rtl' ? dist() : -dist()),
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true },
      });
      gsap.fromTo(el.querySelector('.rail__bar > span'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } });
    }, el);
    return () => { ctx.revert(); el.style.height = ''; };
  }, []);
  return (
    <section ref={ref} className="rail">
      <div className="rail__stage">
        <div className="container rail__head">
          <div>
            <p className="kicker">{kicker}</p>
            <h2 className="h1">{title}</h2>
          </div>
          <div className="rail__bar" aria-hidden><span /></div>
        </div>
        <div className="rail__view" ref={rail}>
          <div className="rail__track">
            {best.map((p) => (
              <div key={p.slug} className="rail__item"><ProductCard p={p} locale={locale} sizes="320px" /></div>
            ))}
            <Link href={`/${locale}/shop`} className="rail__more" data-cursor={ar ? 'الكل' : 'All'}>
              <span className="h2">{ar ? 'شوف كل المنتجات' : 'See all products'}</span>
              <span className="cat__arrow" aria-hidden>{ar ? '←' : '→'}</span>
              <span className="caption">{ar ? `${num(products.length, locale)} منتج` : `${products.length} products`}</span>
            </Link>
          </div>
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
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 70%', end: 'center 45%', scrub: 0.5 } });
      tl.from(el.querySelectorAll('.bf__jar'), { yPercent: -260, rotate: (i) => (i % 2 ? 18 : -18), opacity: 0, stagger: 0.12, ease: 'power2.in' })
        .from(el.querySelector('.bf__ribbon'), { scaleX: 0, ease: 'power2.out' }, '>-0.1')
        .from(el.querySelector('.bf__tag'), { scale: 0, rotate: -20, ease: 'back.out(2)' }, '<0.1');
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
/* Story: pinned; steps advance with scroll and the picture changes with them */
export function Story({ locale, steps }: { locale: Locale; steps: { h: string; p: string; img: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || matchMedia('(max-width: 860px)').matches) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el, start: 'top top', end: 'bottom bottom',
        onUpdate: (s) => setCur(Math.min(steps.length - 1, Math.floor(s.progress * steps.length * 0.999))),
      });
      gsap.fromTo(el.querySelector('.story__line > span'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } });
    }, el);
    return () => ctx.revert();
  }, [steps.length]);
  return (
    <section ref={ref} className="story" id="siwa" style={{ ['--n' as string]: steps.length }}>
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
              <div key={s.h} className={`story__step ${i === cur ? 'is-on' : ''} ${i < cur ? 'is-done' : ''}`}>
                <span className="story__n">{num(i + 1, locale)}</span>
                <div>
                  <h3>{s.h}</h3>
                  <p>{s.p}</p>
                </div>
                <Photo name={s.img} alt="" className="story__mob" sizes="90vw" />
              </div>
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
