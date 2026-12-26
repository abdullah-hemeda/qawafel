'use client';

import { useRef, useState } from 'react';
import { type Locale } from '@/lib/i18n';
import { reduced } from '../motion/Motion';
import { Say, SayDots } from '../ui';

type L = { ar: string; en: string };

/* The first things people ask on a food store (TEMPORARY copy, matches the shipping and legal pages). */
const ASK: { q: L; a: L; face: string }[] = [
  {
    q: { ar: 'أطلب إزاي؟', en: 'How do I order?' },
    a: { ar: 'اختار اللي يعجبك وحطه في السلة، وأكّد الطلب في أقل من دقيقة. ولو حابب تطلب على واتساب، موجودين.', en: 'Pick what you like, add it to the cart and confirm in under a minute. Prefer WhatsApp? We are there too.' },
    face: 'talk',
  },
  {
    q: { ar: 'الدفع عند الاستلام؟', en: 'Cash on delivery?' },
    a: { ar: 'أيوه، تدفع لما الطلب يوصل لإيدك. مفيش أي دفع مقدم.', en: 'Yes. You pay when the order is in your hands, nothing upfront.' },
    face: 'wink',
  },
  {
    q: { ar: 'التوصيل بياخد قد إيه؟', en: 'How long is delivery?' },
    a: { ar: 'يوم أو اتنين في القاهرة الكبرى، ولحد ٦ أيام لباقي المحافظات. والشحن مجاني من ١٢٠٠ جنيه.', en: '1 to 2 days in Greater Cairo, up to 6 days elsewhere. Free shipping from EGP 1,200.' },
    face: 'calm',
  },
  {
    q: { ar: 'المنتجات طبيعية؟', en: 'Is it all natural?' },
    a: { ar: 'كلها طبيعية ١٠٠٪. العسل خام ومش متسخن، والزيت معصور على البارد، ومفيش أي إضافات.', en: 'All of it. Raw honey that is never heated, cold-pressed oil, nothing added.' },
    face: 'laugh',
  },
  {
    q: { ar: 'أختار إيه هدية؟', en: 'What makes a good gift?' },
    a: { ar: 'اعمل صندوقك بنفسك واختار اللي تحبه، وإحنا نغلّفه. أو جرّب «على ذوقك» تحت وأنا أختارلك.', en: 'Build your own box and we wrap it. Or try “Your taste” below and I will pick for you.' },
    face: 'wow',
  },
];
const HELLO: L = { ar: 'أهلًا بيك! اختار أي سؤال من دول، وأنا أجاوبك على طول.', en: "Hi there! Pick a question and I'll answer right away." };
const FACES = ['smile', 'think', 'talk', 'wink', 'calm', 'laugh', 'wow'];

/** Ask the guide: tap a common question, his face reacts and he answers in the speech card. */
export function AskGuide({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const [active, setActive] = useState(-1);
  const [typing, setTyping] = useState(false);
  const [key, setKey] = useState(0);
  const timer = useRef(0);
  const face = typing ? 'think' : active < 0 ? 'smile' : ASK[active].face;
  const text = active < 0 ? HELLO : ASK[active].a;

  const ask = (i: number) => {
    setActive(i);
    clearTimeout(timer.current);
    if (reduced()) { setKey((k) => k + 1); return; }
    setTyping(true); setKey((k) => k + 1);
    timer.current = window.setTimeout(() => { setTyping(false); setKey((k) => k + 1); }, 650);
  };

  return (
    <section className="section container" aria-labelledby="ask-h">
      <div className="ask reveal">
        <div className="ask__copy">
          <p className="kicker">{ar ? 'عندك سؤال؟' : 'Got a question?'}</p>
          <h2 id="ask-h" className="h1">{ar ? 'اسأل الدليل' : 'Ask the guide'}</h2>
          <div className="ask__list" role="group" aria-label={ar ? 'أسئلة شائعة' : 'Common questions'}>
            {ASK.map((x, i) => (
              <button key={x.q.en} type="button" className={`ask__q${active === i ? ' is-on' : ''}`} aria-pressed={active === i} onClick={() => ask(i)}>
                <span>{x.q[locale]}</span>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            ))}
          </div>
        </div>
        <div className="ask__stage">
          <Say key={key} live className="ask__say" tail="down" who={ar ? 'دليل قوافل' : 'Qawafel guide'}>
            {typing ? <SayDots label={ar ? 'بيكتب' : 'Typing'} /> : <p>{text[locale]}</p>}
          </Say>
          <div className="ask__face">
            {FACES.map((f) => (
              <img key={f} src={`/img/guide/h-${f}.webp`} alt="" width={560} height={560} loading="lazy" decoding="async" className={f === face ? 'is-on' : ''} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
