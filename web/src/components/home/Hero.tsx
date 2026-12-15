'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { type Locale } from '@/lib/i18n';
import { reduced } from '../motion/Motion';
import { MotifKhatem } from '../ui';

type L = { ar: string; en: string };

/* Hero art size (cut-out, 2x upscaled). */
const HERO_W = 1526;
const HERO_H = 1889;

/* The first things people ask when they land on a food store (TEMPORARY copy, matches shipping and legal pages). */
const ASK: { q: L; a: L }[] = [
  {
    q: { ar: 'أطلب إزاي؟', en: 'How do I order?' },
    a: { ar: 'اختار اللي يعجبك وحطه في السلة، وأكّد الطلب في أقل من دقيقة. ولو حابب تطلب على واتساب، موجودين.', en: 'Pick what you like, add it to the cart and confirm in under a minute. Prefer WhatsApp? We are there too.' },
  },
  {
    q: { ar: 'الدفع عند الاستلام؟', en: 'Cash on delivery?' },
    a: { ar: 'أيوه، تدفع لما الطلب يوصل لإيدك. مفيش أي دفع مقدم.', en: 'Yes. You pay when the order is in your hands, nothing upfront.' },
  },
  {
    q: { ar: 'التوصيل بياخد قد إيه؟', en: 'How long is delivery?' },
    a: { ar: 'يوم أو اتنين في القاهرة الكبرى، ولحد ٦ أيام لباقي المحافظات. والشحن مجاني من ١٢٠٠ جنيه.', en: '1 to 2 days in Greater Cairo, up to 6 days elsewhere. Free shipping from EGP 1,200.' },
  },
  {
    q: { ar: 'المنتجات طبيعية؟', en: 'Is it all natural?' },
    a: { ar: 'كلها طبيعية ١٠٠٪. العسل خام ومش متسخن، والزيت معصور على البارد، ومفيش أي إضافات.', en: 'All of it. Raw honey that is never heated, cold-pressed oil, nothing added.' },
  },
  {
    q: { ar: 'أختار إيه هدية؟', en: 'What makes a good gift?' },
    a: { ar: 'اعمل صندوقك بنفسك واختار اللي تحبه، وإحنا نغلّفه. أو انزل تحت لـ«على ذوقك» وأنا أختارلك.', en: 'Build your own box and we wrap it. Or scroll down to “Your taste” and I will pick for you.' },
  },
];

const HELLO: L = { ar: 'أهلًا بيك في قوافل! اسألني أي حاجة، أو اختار سؤال من دول.', en: 'Welcome to Qawafel! Ask me anything, or pick a question.' };

/**
 * Hero: the promise on one side; the guide and his camel on the other.
 * Visitors tap a common question and the guide answers in a branded speech card.
 */
export function Hero({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const root = useRef<HTMLElement>(null);
  const [say, setSay] = useState<L | null>(null);
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(-1);
  const [sayKey, setSayKey] = useState(0);
  const timer = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const greet = () => { setSay(HELLO); setSayKey((k) => k + 1); };
    if (reduced()) { greet(); return; }
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from(q('.hl__title .ln > span'), { yPercent: 110, duration: 1.2, stagger: 0.08 })
        .from(q('.hl__kicker, .hl__sub, .hl__ctas, .hl__ask'), { y: 18, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.2)
        .from(q('.hl__art img'), { y: 50, opacity: 0, scale: 0.97, duration: 1.5, transformOrigin: '50% 100%' }, 0.1)
        .from(q('.hl__shadow'), { scaleX: 0.6, opacity: 0, duration: 1.4 }, 0.2)
        .add(greet, 1);
      if (window.__qIntroDone) tl.play();
      else window.addEventListener('qawafel:intro-done', () => tl.play(), { once: true });
    }, el);
    return () => { ctx.revert(); clearTimeout(timer.current); };
  }, []);

  // Keep the speech card just under the title's first line, so the two never overlap.
  useEffect(() => {
    const el = root.current;
    const art = el?.querySelector<HTMLElement>('.hl__art');
    const l1 = el?.querySelector<HTMLElement>('.hl__title .ln');
    if (!el || !art || !l1) return;
    const place = () => {
      const a = art.getBoundingClientRect(), t = l1.getBoundingClientRect();
      art.style.setProperty('--say-top', `${Math.round(Math.max(a.height * 0.1, t.bottom - a.top + 14))}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ask = (i: number) => {
    setActive(i);
    clearTimeout(timer.current);
    if (reduced()) { setSay(ASK[i].a); setSayKey((k) => k + 1); return; }
    // A short "typing" beat, so the answer feels like it comes from him.
    setTyping(true); setSayKey((k) => k + 1);
    timer.current = window.setTimeout(() => { setTyping(false); setSay(ASK[i].a); setSayKey((k) => k + 1); }, 700);
  };

  return (
    <section ref={root} className="hl" aria-label={ar ? 'قوافل' : 'Qawafel'}>
      <div className="hl__in container">
        <div className="hl__copy">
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
          <div className="hl__ask" role="group" aria-label={ar ? 'اسأل الدليل' : 'Ask the guide'}>
            {ASK.map((x, i) => (
              <button key={x.q.en} type="button" className={`hl__chip${active === i ? ' is-on' : ''}`} aria-pressed={active === i} onClick={() => ask(i)}>{x.q[locale]}</button>
            ))}
          </div>
        </div>

        <div className="hl__art" style={{ ['--ar' as string]: `${HERO_W} / ${HERO_H}` }}>
          <span className="hl__shadow" aria-hidden />
          <img
            src="/img/hero-duo-1200.webp"
            srcSet="/img/hero-duo-800.webp 800w, /img/hero-duo-1200.webp 1200w, /img/hero-duo-1526.webp 1526w"
            sizes="(max-width: 860px) 92vw, 46vw"
            alt={ar ? 'دليل قوافل شايل سبت فيه تمر وعسل وزيت، وجنبه الجمل' : 'The Qawafel guide holding a basket of dates, honey and oil, with his camel'}
            width={HERO_W} height={HERO_H} fetchPriority="high"
          />
          {(say || typing) && (
            <div className="hl__say" key={sayKey} aria-live="polite">
              <span className="hl__say-band" aria-hidden />
              <span className="hl__say-who"><MotifKhatem size={22} />{ar ? 'دليل قوافل' : 'Qawafel guide'}</span>
              {typing
                ? <span className="hl__dots" role="status" aria-label={ar ? 'بيكتب' : 'Typing'}><i /><i /><i /></span>
                : <p>{say![locale]}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
