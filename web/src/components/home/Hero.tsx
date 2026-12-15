'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { type Locale } from '@/lib/i18n';
import { finePointer, reduced } from '../motion/Motion';

type L = { ar: string; en: string };
/* Questions the visitor can ask the guide (TEMPORARY copy). */
const ASK: { q: L; a: L }[] = [
  { q: { ar: 'سلّم عليه', en: 'Say hello' }, a: { ar: 'وعليكم السلام! نوّرت قوافل، اتفضل اختار براحتك.', en: 'Hello and welcome! Take your time and look around.' } },
  { q: { ar: 'إيه أحلى تمر عندكم؟', en: 'Your best dates?' }, a: { ar: 'لو بتحب الطري خد السكري، وللضيوف المجدول. وتحت هسألك كام سؤال وأقولك بالظبط.', en: 'Soft? Sukkari. For guests? Medjool. Scroll down and I will pick for you.' } },
  { q: { ar: 'العسل طبيعي؟', en: 'Is the honey raw?' }, a: { ar: 'طبيعي ١٠٠٪، مش متسخن ومفيهوش سكر. ولو معجبكش رجّعه.', en: 'Fully raw, never heated, no sugar. If you do not love it, send it back.' } },
  { q: { ar: 'بتوصلوا فين؟', en: 'Where do you deliver?' }, a: { ar: 'لكل المحافظات، من يوم لـ ٦ أيام، وتدفع لما تستلم.', en: 'Across Egypt in 1 to 6 days, and you pay on delivery.' } },
];
const POKE: L[] = [
  { ar: 'هههه، بتزغزغني؟ جرّب تسألني سؤال.', en: 'Ha, that tickles! Ask me something.' },
  { ar: 'التمر ده لسه واصل النهارده، طازة.', en: 'These dates just arrived today.' },
  { ar: 'خد تمراية… لا استنى، دي للزباين.', en: 'Have a date… actually, those are for customers.' },
];
/* What the guide says when you poke the camel. */
const CAMEL: L[] = [
  { ar: 'ده رفيق الطريق، عينه على كل حاجة بتعملها.', en: 'That is my travel buddy. He watches everything you do.' },
  { ar: 'سيبه، بيحب التمر أكتر مني.', en: 'Leave him be, he loves dates more than I do.' },
  { ar: 'لو طلبت دلوقتي، هو اللي هيشيل الطلب.', en: 'Order now and he carries it himself.' },
];

/**
 * Hero: the promise on one side, the guide on the other. His camel follows the pointer with its head, and he answers a few quick questions.
 */
export function Hero({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLImageElement>(null);
  const camel = useRef<HTMLImageElement>(null);
  const [say, setSay] = useState<L | null>(null);
  const [sayKey, setSayKey] = useState(0);
  const poke = useRef(0);
  const cpoke = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
      tl.from(q('.hl__title .ln > span'), { yPercent: 110, duration: 1.2, stagger: 0.08 })
        .from(q('.hl__kicker, .hl__sub, .hl__ctas, .hl__ask'), { y: 18, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.2)
        .from(q('.hl__figure'), { y: 60, opacity: 0, duration: 1.4 }, 0.1)
        .from(q('.hl__camel'), { x: -50, opacity: 0, duration: 1.5 }, 0.3)
        .add(() => { setSay({ ar: 'أهلًا بيك! اسألني أي حاجة.', en: 'Welcome! Ask me anything.' }); setSayKey((k) => k + 1); }, 0.9);
      if (window.__qIntroDone) tl.play();
      else window.addEventListener('qawafel:intro-done', () => tl.play(), { once: true });
      // Breathing.
      gsap.to(q('.hl__camel-body'), { scaleY: 1.006, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%', delay: 0.7 });
      gsap.to(q('.hl__body'), { scaleY: 1.008, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%' });
    }, el);

    // The camel's head looks towards the pointer; its long neck gives room to turn.
    const h = camel.current;
    if (!h) return () => ctx.revert();
    const rot = gsap.quickTo(h, 'rotate', { duration: 0.7, ease: 'power3' });
    const hx = gsap.quickTo(h, 'x', { duration: 0.7, ease: 'power3' });
    const hy = gsap.quickTo(h, 'y', { duration: 0.7, ease: 'power3' });
    const look = (px: number, py: number) => {
      const r = h.getBoundingClientRect();
      const cx = r.left + r.width * 0.843, cy = r.top + r.height * 0.11;
      const nx = gsap.utils.clamp(-1, 1, (px - cx) / 560), ny = gsap.utils.clamp(-1, 1, (py - cy) / 460);
      rot(nx * 5); hx(nx * 7); hy(ny * 6);
    };
    let off = () => {};
    if (finePointer()) {
      const move = (e: PointerEvent) => look(e.clientX, e.clientY);
      window.addEventListener('pointermove', move, { passive: true });
      off = () => window.removeEventListener('pointermove', move);
    } else {
      // Touch: the camel glances around on its own.
      const id = window.setInterval(() => look(innerWidth * Math.random(), innerHeight * (0.2 + Math.random() * 0.6)), 2600);
      off = () => clearInterval(id);
    }
    const nudge = () => {
    talk(CAMEL[cpoke.current++ % CAMEL.length]);
    const c = camel.current;
    if (c && !reduced()) gsap.fromTo(c, { rotate: '+=0' }, { keyframes: [{ rotate: '-=6', duration: 0.12 }, { rotate: '+=10', duration: 0.16 }, { rotate: '-=4', duration: 0.3, ease: 'back.out(3)' }] });
  };

  return () => { off(); ctx.revert(); };
  }, []);

  const talk = (l: L) => {
    setSay(l); setSayKey((k) => k + 1);
    const h = head.current;
    if (h && !reduced()) gsap.to(h, { keyframes: [{ yPercent: 0.45, duration: 0.14, ease: 'power2.out' }, { yPercent: 0, duration: 0.4, ease: 'back.out(3)' }] });
  };

  const nudge = () => {
    talk(CAMEL[cpoke.current++ % CAMEL.length]);
    const c = camel.current;
    if (c && !reduced()) gsap.fromTo(c, { rotate: '+=0' }, { keyframes: [{ rotate: '-=6', duration: 0.12 }, { rotate: '+=10', duration: 0.16 }, { rotate: '-=4', duration: 0.3, ease: 'back.out(3)' }] });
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
            {ASK.map((x) => (
              <button key={x.q.en} type="button" className="hl__chip" onClick={() => talk(x.a)}>{x.q[locale]}</button>
            ))}
          </div>
        </div>

        <div className="hl__guide">
          {say && (
            <p className="hl__say" key={sayKey} aria-live="polite">{say[locale]}</p>
          )}
          <button type="button" className="hl__camel" aria-label={ar ? 'الجمل' : 'The camel'} onClick={nudge}>
            <img className="hl__camel-body" src="/img/camel-body-818.webp" srcSet="/img/camel-body-480.webp 480w, /img/camel-body-818.webp 818w" sizes="(max-width: 860px) 210px, 460px" alt="" width={818} height={1004} />
            <img ref={camel} className="hl__camel-head" src="/img/camel-head-818.webp" srcSet="/img/camel-head-480.webp 480w, /img/camel-head-818.webp 818w" sizes="(max-width: 860px) 210px, 460px" alt="" width={818} height={1004} />
          </button>
          <button type="button" className="hl__figure" aria-label={ar ? 'كلّم الدليل' : 'Talk to the guide'} onClick={() => talk(POKE[poke.current++ % POKE.length])}>
            <span className="hl__shadow" aria-hidden />
            <span className="hl__body" aria-hidden>
              <img src="/img/guide-hero-body-734.webp" srcSet="/img/guide-hero-body-480.webp 480w, /img/guide-hero-body-734.webp 734w" sizes="(max-width: 860px) 160px, 340px" alt="" width={734} height={1499} fetchPriority="high" />
              <img ref={head} className="hl__head" src="/img/guide-hero-head-734.webp" srcSet="/img/guide-hero-head-480.webp 480w, /img/guide-hero-head-734.webp 734w" sizes="(max-width: 860px) 160px, 340px" alt="" width={734} height={1499} />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
