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
                <svg width="14" height="14" viewBox="0 0 20 20"><path d="M10 1 19 10 10 19 1 10Z" fill="var(--amber)" /></svg>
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
              <span className="cat__arrow" aria-hidden><Arrow ar={ar} /></span>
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
      // Tied to the scroll (scrubbed), so the jars settle into the box at the visitor's own pace.
      const box = el.querySelector('.bf__box') ?? el;
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: box, start: 'top 92%', end: 'center 58%', scrub: 0.9 } });
      tl.from(el.querySelectorAll('.bf__jar'), { yPercent: -70, scale: 0.9, rotate: (i) => (i % 2 ? 8 : -8), opacity: 0, duration: 1, stagger: 0.22 })
        .from(el.querySelector('.bf__ribbon'), { scaleX: 0, duration: 0.8 }, '>-0.3')
        .from(el.querySelector('.bf__tag'), { scale: 0.4, rotate: -16, opacity: 0, duration: 0.6 }, '<0.2');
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
                <div className="bf__jar"><Photo name={p.image} alt="" sizes="140px" priority /><span>{p.name[locale]}</span></div>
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
/* Journey: pinned; the scroll walks through the steps. The guide changes pose, the disc changes colour and turns. */
type T2 = { ar: string; en: string };
const JOURNEY: { pose: string; prop: string; color: string; h: T2; p: T2 }[] = [
  { pose: 'guide-point', prop: 'cut-dates', color: '#F2DCC2', h: { ar: 'بنلف على المزارع', en: 'We visit the farms' }, p: { ar: 'قبل كل موسم بنزور النخل والمناحل والمعاصر، ونقعد مع أصحابها. اللي مش مقتنعين بيه مش بنشتري منه.', en: 'Before every season we visit the palms, hives and presses and sit with their owners. If we are not convinced, we do not buy.' } },
  { pose: 'guide-camel', prop: 'cut-honey', color: '#EBD2AC', h: { ar: 'بنستنى الوقت الصح', en: 'We wait for the right time' }, p: { ar: 'التمر بيتقطف لما يستوي على النخلة، والعسل بيتفرز لما الشمع يقفل عليه. مفيش استعجال.', en: 'Dates are picked when they ripen on the palm, honey is spun once the comb is capped. No rushing.' } },
  { pose: 'guide-basket', prop: 'cut-dates', color: '#F4E3C4', h: { ar: 'بنفرز بإيدينا', en: 'We sort by hand' }, p: { ar: 'كل دفعة بتتفرز حبة حبة. الحبة المكسورة أو الناشفة زيادة مبتدخلش العلبة.', en: 'Every batch is sorted one by one. Broken or over-dry dates never make it into the box.' } },
  { pose: 'guide-tea', prop: 'cut-honey', color: '#E8DCC6', h: { ar: 'بندوق قبل ما نبيع', en: 'We taste before we sell' }, p: { ar: 'بنقعد ندوق كل دفعة مع كوباية شاي، والعسل بنتأكد إنه طبيعي قبل ما يتعبى.', en: 'Each batch gets tasted over a glass of tea, and every honey is checked before it is jarred.' } },
  { pose: 'guide-pour-oil', prop: 'cut-oil', color: '#DFE6D2', h: { ar: 'بنعبّي في نفس اليوم', en: 'We pack the same day' }, p: { ar: 'علب نضيفة ومقفولة كويس، ومكتوب عليها تاريخ التعبئة علشان توصلك طازة.', en: 'Clean, tightly sealed jars with the packing date on them, so it reaches you fresh.' } },
  { pose: 'guide-three', prop: 'cut-dates', color: '#F1DABF', h: { ar: 'ونوصّلها لحد عندك', en: 'And bring it to your door' }, p: { ar: 'بنكلمك نأكد الطلب، والمندوب بيوصل في يوم لـ ٦ أيام، وتدفع لما تستلم.', en: 'We call to confirm, the courier arrives in 1 to 6 days, and you pay on delivery.' } },
];

export function Journey({ locale, id = 'story' }: { locale: Locale; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  const ar = locale === 'ar';
  const n = JOURNEY.length;
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || matchMedia('(max-width: 860px)').matches) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: 'top top', end: 'bottom bottom' };
      ScrollTrigger.create({ ...st, onUpdate: (s) => setCur(Math.min(n - 1, Math.floor(s.progress * n * 0.999))) });
      gsap.to(el.querySelector('.jr__disc'), { rotate: 140, ease: 'none', scrollTrigger: { ...st, scrub: 0.6 } });
      gsap.fromTo(el.querySelector('.jr__bar > span'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { ...st, scrub: true } });
      el.querySelectorAll<HTMLElement>('.jr__dia').forEach((d, k) => {
        gsap.fromTo(d, { y: 80 * (k % 2 ? 1 : -1) }, { y: -120 * (k % 2 ? 1 : -1), rotate: 90, ease: 'none', scrollTrigger: { ...st, scrub: 0.8 } });
      });
    }, el);
    return () => ctx.revert();
  }, [n]);
  const two = (k: number) => num(k, locale).padStart(2, ar ? '٠' : '0');
  return (
    <section ref={ref} className="jr" id={id} style={{ ['--n' as string]: n, ['--c' as string]: JOURNEY[cur].color }}>
      <div className="jr__stage container">
        <div className="jr__copy">
          <p className="kicker">{ar ? 'رحلة كل علبة' : 'The journey of every jar'}</p>
          <h2 className="h1">{ar ? 'من الأرض لحد بابك' : 'From the land to your door'}</h2>
          <div className="jr__now" aria-live="polite">
            {JOURNEY.map((s, k) => (
              <div key={k} className={`jr__step ${k === cur ? 'is-on' : ''} ${k < cur ? 'is-past' : ''}`} aria-hidden={k !== cur}>
                <h3>{s.h[locale]}</h3>
                <p>{s.p[locale]}</p>
              </div>
            ))}
          </div>
          <div className="jr__meta">
            <span className="jr__count"><strong>{two(cur + 1)}</strong> / {two(n)}</span>
            <span className="jr__bar"><span /></span>
          </div>
        </div>
        <div className="jr__visual" aria-hidden>
          <div className="jr__disc"><span className="jr__orbit" /></div>
          {[0, 1, 2, 3].map((k) => (
            <svg key={k} className={`jr__dia jr__dia--${k}`} viewBox="0 0 20 20"><path d="M10 1 19 10 10 19 1 10Z" /></svg>
          ))}
          {JOURNEY.map((s, k) => (
            <div key={k} className={`jr__scene ${k === cur ? 'is-on' : ''} ${k < cur ? 'is-past' : ''}`}>
              <Photo name={s.prop} alt="" className="jr__prop" sizes="220px" />
              <Photo name={s.pose} alt="" className="jr__pose" sizes="(max-width: 860px) 70vw, 520px" />
            </div>
          ))}
        </div>
      </div>
      <ol className="jr__list container">
        {JOURNEY.map((s, k) => (
          <li key={k} style={{ ['--c' as string]: s.color }}>
            <Photo name={s.pose} alt="" className="jr__list-img" sizes="40vw" />
            <div>
              <span className="jr__count">{two(k + 1)}</span>
              <h3>{s.h[locale]}</h3>
              <p>{s.p[locale]}</p>
            </div>
          </li>
        ))}
      </ol>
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
