'use client';

import gsap from 'gsap';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { bySlug, CATEGORY_META, categories, type CategoryId } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';
import { flyToCart, reduced } from '../motion/Motion';
import { Photo } from '../ui';

type L = { ar: string; en: string };
/** scored: counts towards the match; amount: picks the size instead. */
type Q = { id: string; q: L; w: number; amount?: boolean; options: { id: string; label: L }[] };

const BUDGET: Q = { id: 'budget', w: 1, q: { ar: 'وميزانيتك؟', en: 'And your budget?' }, options: [
  { id: 'low', label: { ar: 'اقتصادي', en: 'Easy on the pocket' } },
  { id: 'mid', label: { ar: 'متوسط', en: 'Middle' } },
  { id: 'high', label: { ar: 'الأحسن مهما كان السعر', en: 'The best, whatever it costs' } },
] };
const AMOUNT: Q = { id: 'amount', w: 0, amount: true, q: { ar: 'هيكفي مين؟', en: 'Who is it for?' }, options: [
  { id: '0', label: { ar: 'ليا أنا بس', en: 'Just me' } },
  { id: '1', label: { ar: 'للبيت كله', en: 'The whole house' } },
  { id: '2', label: { ar: 'عزومة أو عيلة كبيرة', en: 'Guests or a big family' } },
] };

/* TEMPORARY questions and taste profiles, written from the tasting notes; the client can tune them. */
const QUESTIONS: Record<CategoryId, Q[]> = {
  dates: [
    { id: 'tex', w: 3, q: { ar: 'بتحب التمرة تبقى…', en: 'You like your date…' }, options: [
      { id: 'soft', label: { ar: 'طرية وبتدوب', en: 'Soft, melting' } },
      { id: 'firm', label: { ar: 'متماسكة وليها قوام', en: 'Firm and chewy' } },
      { id: 'dry', label: { ar: 'ناشفة شوية ومقرمشة', en: 'Drier, with a crunch' } },
    ] },
    { id: 'sweet', w: 2, q: { ar: 'والحلاوة؟', en: 'How sweet?' }, options: [
      { id: 'light', label: { ar: 'خفيفة', en: 'Light' } },
      { id: 'mid', label: { ar: 'معتدلة', en: 'Medium' } },
      { id: 'high', label: { ar: 'عالية زي الكراميل', en: 'Rich, like caramel' } },
    ] },
    { id: 'use', w: 2, q: { ar: 'هتاكله إمتى غالبًا؟', en: 'When will you eat it?' }, options: [
      { id: 'coffee', label: { ar: 'مع القهوة أو الشاي', en: 'With coffee or tea' } },
      { id: 'daily', label: { ar: 'سناك كل يوم', en: 'An everyday snack' } },
      { id: 'gift', label: { ar: 'للضيوف والهدايا', en: 'For guests and gifts' } },
      { id: 'stuff', label: { ar: 'محشي أو في الحلويات', en: 'Stuffed or in desserts' } },
    ] },
    { id: 'size', w: 1, q: { ar: 'حجم الحباية؟', en: 'What size of date?' }, options: [
      { id: 'big', label: { ar: 'كبيرة ومليانة', en: 'Big and plump' } },
      { id: 'mid', label: { ar: 'وسط', en: 'Medium' } },
      { id: 'small', label: { ar: 'صغيرة، لقمة واحدة', en: 'Small, one bite' } },
    ] },
    BUDGET,
    AMOUNT,
  ],
  honey: [
    { id: 'taste', w: 3, q: { ar: 'بتحب طعم العسل…', en: 'You like honey that is…' }, options: [
      { id: 'light', label: { ar: 'خفيف وفاتح', en: 'Light and mild' } },
      { id: 'bold', label: { ar: 'قوي وغامق', en: 'Bold and dark' } },
    ] },
    { id: 'tex', w: 2, q: { ar: 'وشكله؟', en: 'And the texture?' }, options: [
      { id: 'liquid', label: { ar: 'سايل وناعم', en: 'Smooth and runny' } },
      { id: 'chunky', label: { ar: 'فيه شمع أو مكسرات', en: 'With comb or nuts' } },
    ] },
    { id: 'use', w: 2, q: { ar: 'هتاكله إزاي؟', en: 'How will you have it?' }, options: [
      { id: 'daily', label: { ar: 'مع الفطار والشاي', en: 'Breakfast and tea' } },
      { id: 'spoon', label: { ar: 'معلقة الصبح', en: 'A spoon every morning' } },
      { id: 'kids', label: { ar: 'للأطفال', en: 'For the kids' } },
      { id: 'gift', label: { ar: 'هدية لحد غالي', en: 'As a gift' } },
    ] },
    { id: 'scent', w: 1, q: { ar: 'الريحة اللي تشدك؟', en: 'Which aroma draws you in?' }, options: [
      { id: 'floral', label: { ar: 'زهور وفواكه', en: 'Flowers and fruit' } },
      { id: 'deep', label: { ar: 'خشب وأعشاب', en: 'Wood and herbs' } },
      { id: 'any', label: { ar: 'مش فارقة', en: 'No preference' } },
    ] },
    BUDGET,
    AMOUNT,
  ],
  oil: [
    { id: 'use', w: 3, q: { ar: 'هتستخدمه في…', en: 'You will use it for…' }, options: [
      { id: 'raw', label: { ar: 'السلطة والغمس', en: 'Salads and dipping' } },
      { id: 'cook', label: { ar: 'الطبخ اليومي', en: 'Everyday cooking' } },
      { id: 'both', label: { ar: 'الاتنين', en: 'Both' } },
    ] },
    { id: 'taste', w: 2, q: { ar: 'والطعم؟', en: 'And the taste?' }, options: [
      { id: 'bold', label: { ar: 'أخضر وفيه حرقة', en: 'Green and peppery' } },
      { id: 'mild', label: { ar: 'هادي', en: 'Mild' } },
    ] },
    BUDGET,
    AMOUNT,
  ],
};

const PROFILES: Record<CategoryId, [string, Record<string, string[]>][]> = {
  dates: [
    ['dates-sukkari-rutab', { tex: ['soft'], sweet: ['high'], use: ['coffee', 'gift'], size: ['mid'], budget: ['mid'] }],
    ['dates-medjool', { tex: ['soft', 'firm'], sweet: ['high'], use: ['gift', 'stuff'], size: ['big'], budget: ['mid', 'high'] }],
    ['dates-siwi', { tex: ['soft'], sweet: ['mid', 'high'], use: ['daily', 'stuff'], size: ['mid'], budget: ['low'] }],
    ['dates-ajwa', { tex: ['soft'], sweet: ['light'], use: ['daily', 'gift'], size: ['small', 'mid'], budget: ['high'] }],
    ['dates-mufattal', { tex: ['firm'], sweet: ['mid', 'high'], use: ['coffee'], size: ['mid'], budget: ['mid'] }],
    ['dates-safawi', { tex: ['firm', 'soft'], sweet: ['light', 'mid'], use: ['daily', 'coffee'], size: ['big', 'mid'], budget: ['mid'] }],
    ['dates-saqei', { tex: ['dry'], sweet: ['light', 'mid'], use: ['coffee', 'stuff'], size: ['mid'], budget: ['mid', 'low'] }],
  ],
  honey: [
    ['honey-barseem', { taste: ['light'], tex: ['liquid'], use: ['daily', 'kids'], scent: ['floral', 'any'], budget: ['low'] }],
    ['honey-mawaleh', { taste: ['light'], tex: ['liquid'], use: ['daily', 'gift'], scent: ['floral'], budget: ['low', 'mid'] }],
    ['honey-nigella', { taste: ['bold'], tex: ['liquid'], use: ['spoon'], scent: ['deep'], budget: ['mid'] }],
    ['honey-sidr', { taste: ['bold'], tex: ['liquid'], use: ['gift', 'spoon'], scent: ['deep', 'any'], budget: ['high'] }],
    ['honey-athl', { taste: ['bold'], tex: ['liquid'], use: ['daily', 'spoon'], scent: ['deep'], budget: ['mid'] }],
    ['honey-nuts', { taste: ['light'], tex: ['chunky'], use: ['kids', 'gift'], scent: ['any', 'floral'], budget: ['mid'] }],
    ['honey-comb', { taste: ['light', 'bold'], tex: ['chunky'], use: ['gift'], scent: ['floral', 'any'], budget: ['high'] }],
  ],
  oil: [
    ['oil-extra-virgin', { use: ['raw', 'both'], taste: ['bold'], budget: ['high', 'mid'] }],
    ['oil-virgin', { use: ['cook', 'both'], taste: ['mild'], budget: ['low', 'mid'] }],
  ],
};

/* What the guide says while you answer. */
const TALK: { pose: string; say: L }[] = [
  { pose: 'guide-three', say: { ar: 'أهلًا بيك! أنا دليلك في قوافل. قولي بتدوّر على إيه، وأنا هختارلك.', en: 'Welcome! I am your guide at Qawafel. Tell me what you are after and I will choose for you.' } },
  { pose: 'guide-point', say: { ar: 'اختيار حلو. يلا نبدأ بأهم سؤال.', en: 'Good choice. Let us start with the big one.' } },
  { pose: 'guide-side', say: { ar: 'ممم، فهمتك. كمّل كده.', en: 'Hmm, I see. Keep going.' } },
  { pose: 'guide-full', say: { ar: 'ذوقك يفرّق معايا. سؤال كمان.', en: 'You have taste. One more.' } },
  { pose: 'guide-point', say: { ar: 'خلاص قربنا، في دماغي كذا حاجة.', en: 'Nearly there, I have a few in mind.' } },
  { pose: 'guide-side', say: { ar: 'آخر حاجة وأقولك.', en: 'Last thing, then I will tell you.' } },
  { pose: 'guide-full', say: { ar: 'تمام كده. استعد!', en: 'All set. Get ready!' } },
];
const REVEAL_POSE: Record<CategoryId, string> = { dates: 'guide-basket', honey: 'guide-tea', oil: 'guide-pour-oil' };

function rank(cat: CategoryId, answers: Record<string, string>) {
  const qs = QUESTIONS[cat].filter((q) => !q.amount);
  const max = qs.reduce((n, q) => n + q.w, 0);
  return PROFILES[cat]
    .map(([slug, prof], order) => {
      const hits = qs.filter((q) => prof[q.id]?.includes(answers[q.id]));
      return { slug, order, hits, score: hits.reduce((n, q) => n + q.w, 0) / max };
    })
    .sort((a, b) => b.score - a.score || a.order - b.order);
}

/** "What suits you": the guide asks a few questions, one per step, then reveals the best match. */
export function TasteFinder({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const [cat, setCat] = useState<CategoryId | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0); // 0 = kind, 1..n = questions, n+1 = result
  const [thinking, setThinking] = useState(false);
  const { add } = useCart();
  const root = useRef<HTMLDivElement>(null);
  const dir = useRef(1);
  const first = useRef(true);

  const qs = cat ? QUESTIONS[cat] : [];
  const total = 1 + (cat ? qs.length : 5);
  const done = cat !== null && step > qs.length;
  const ranked = useMemo(() => (done && cat ? rank(cat, answers) : []), [done, cat, answers]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = root.current;
    if (!el || reduced()) return;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      gsap.fromTo(q('.tq__body > *'), { x: (ar ? -40 : 40) * dir.current, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
      gsap.fromTo(q('.tq__bubble'), { scale: 0.85, opacity: 0, transformOrigin: ar ? '80% 100%' : '20% 100%' }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(2)' });
      gsap.fromTo(q('.tq__pose.is-on'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out' });
      if (done) {
        gsap.fromTo(q('.tq__res-img'), { scale: 0.5, rotate: -14 }, { scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(1.7)' });
        gsap.fromTo(q('.tq__burst i'), { scale: 0, opacity: 1 }, { scale: 1, opacity: 0, x: (k) => Math.cos(k) * 160, y: (k) => Math.sin(k) * 160, duration: 1.2, stagger: 0.02, ease: 'expo.out' });
        gsap.fromTo(q('.tq__meter > span'), { scaleX: 0 }, { scaleX: (ranked[0]?.score ?? 1), duration: 1.4, delay: 0.3, ease: 'expo.out' });
      }
    }, el);
    return () => ctx.revert();
  }, [step, thinking, ar, done, ranked]);

  const go = (n: number) => { dir.current = n > step ? 1 : -1; setStep(n); };
  const pickCat = (c: CategoryId) => { setCat(c); setAnswers({}); setTimeout(() => go(1), 240); };
  const answer = (qid: string, oid: string) => {
    setAnswers((a) => ({ ...a, [qid]: oid }));
    if (step === qs.length) {
      // the last answer: a short pause while the guide "looks", then the reveal
      setTimeout(() => { setThinking(true); dir.current = 1; }, 240);
      setTimeout(() => { setThinking(false); go(step + 1); }, reduced() ? 300 : 2100);
    } else setTimeout(() => go(step + 1), 240);
  };
  const restart = () => { dir.current = -1; setThinking(false); setStep(0); setCat(null); setAnswers({}); };

  const meta = cat ? CATEGORY_META[cat] : null;
  const best = done ? ranked[0] : null;
  const p = best ? bySlug(best.slug)! : null;
  const also = done ? ranked.slice(1, 3).map((r) => bySlug(r.slug)!) : [];
  const sizeIdx = p ? Math.min(Number(answers.amount ?? 1), p.sizes.length - 1) : 0;
  const size = p ? p.sizes[sizeIdx] : null;
  const letters = ar ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

  const talk = done
    ? { pose: REVEAL_POSE[cat!], say: { ar: 'لقيتها! دي معمولة علشانك.', en: 'Found it! This one is made for you.' } }
    : thinking
      ? { pose: 'guide-back', say: { ar: 'استنى… بدوّر لك على الأحسن في المخزن', en: 'Hold on… looking for the very best one' } }
      : TALK[Math.min(step, TALK.length - 1)];

  return (
    <div ref={root} className={`tq ${thinking ? 'is-thinking' : ''} ${done ? 'is-done' : ''}`} style={{ ['--tint' as string]: meta?.tint ?? '#F4E6D2', ['--dot' as string]: meta?.color ?? 'var(--rust)' }}>
      <aside className="tq__stage" aria-live="polite">
        <div className="tq__bubble" key={`${step}-${thinking}`}>
          <p>{talk.say[locale]}</p>
          {thinking && <span className="tq__dots" aria-hidden><i /><i /><i /></span>}
        </div>
        <div className="tq__poses" aria-hidden>
          {['guide-three', 'guide-point', 'guide-side', 'guide-full', 'guide-back', 'guide-basket', 'guide-tea', 'guide-pour-oil'].map((n) => (
            <Photo key={n} name={n} alt="" className={`tq__pose ${talk.pose === n ? 'is-on' : ''}`} sizes="(max-width: 860px) 40vw, 380px" />
          ))}
        </div>
        <div className="tq__burst" aria-hidden>{Array.from({ length: 14 }, (_, k) => <i key={k} />)}</div>
      </aside>

      <div className="tq__main">
        <div className="tq__top">
          <button type="button" className="tq__back" onClick={() => (done ? restart() : go(step - 1))} disabled={step === 0 || thinking} aria-label={ar ? 'رجوع' : 'Back'}>
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden style={{ transform: ar ? undefined : 'scaleX(-1)' }}><path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <ol className="tq__steps" aria-label={ar ? 'الخطوات' : 'Steps'}>
            {Array.from({ length: total }, (_, i) => (
              <li key={i} className={i < step || done ? 'is-done' : i === step ? 'is-on' : ''}><span /></li>
            ))}
          </ol>
          <span className="tq__count caption">
            {done ? (ar ? 'النتيجة' : 'Your pick') : ar ? `${num(step + 1, locale)} من ${num(total, locale)}` : `${step + 1} of ${total}`}
          </span>
        </div>

        <div className="tq__body">
          {thinking && (
            <div className="tq__wait">
              <div className="tq__spin" aria-hidden>{categories.map((c) => <Photo key={c.id} name={`cut-${c.id}`} alt="" sizes="120px" />)}</div>
              <p className="tq__q">{ar ? 'بنشوف أنسب حاجة ليك…' : 'Finding your best match…'}</p>
            </div>
          )}

          {!thinking && step === 0 && (
            <>
              <h3 className="tq__q">{ar ? 'تحب نبدأ بإيه؟' : 'What are you after?'}</h3>
              <div className="tq__opts tq__opts--kind">
                {categories.map((c) => (
                  <button key={c.id} type="button" className={`tq__kind ${cat === c.id ? 'is-on' : ''}`} style={{ ['--k' as string]: CATEGORY_META[c.id].tint }} onClick={() => pickCat(c.id)}>
                    <Photo name={`cut-${c.id}`} alt="" sizes="200px" />
                    <strong>{c.name[locale]}</strong>
                  </button>
                ))}
              </div>
            </>
          )}

          {!thinking && cat && step >= 1 && step <= qs.length && (() => {
            const q = qs[step - 1];
            return (
              <>
                <h3 className="tq__q">{q.q[locale]}</h3>
                <div className={`tq__opts ${q.options.length === 4 ? 'tq__opts--4' : ''}`}>
                  {q.options.map((o, i) => (
                    <button key={o.id} type="button" className={`tq__opt ${answers[q.id] === o.id ? 'is-on' : ''}`} aria-pressed={answers[q.id] === o.id} onClick={() => answer(q.id, o.id)}>
                      <span className="tq__letter">{letters[i]}</span>
                      <span>{o.label[locale]}</span>
                    </button>
                  ))}
                </div>
              </>
            );
          })()}

          {!thinking && done && p && cat && best && size && (
            <div className="tq__res">
              <Photo name={`cut-${cat}`} alt="" className="tq__res-img" sizes="(max-width: 860px) 60vw, 300px" />
              <div className="tq__res-copy">
                <div className="tq__match">
                  <span>{ar ? `توافق ${num(Math.round(best.score * 100), locale)}٪` : `${Math.round(best.score * 100)}% match`}</span>
                  <span className="tq__meter"><span /></span>
                </div>
                <h3 className="tq__name">{p.name[locale]}</h3>
                <p className="tq__taste">{p.taste[locale]}</p>
                {best.hits.length > 0 && (
                  <ul className="tq__why">
                    {best.hits.slice(0, 3).map((q) => (
                      <li key={q.id}>{q.options.find((o) => o.id === answers[q.id])!.label[locale]}</li>
                    ))}
                  </ul>
                )}
                <p className="tq__price">{size.label[locale]}  |  {money(p.price[size.id], locale)}</p>
                <div className="tq__actions">
                  <button className="btn btn--primary" onClick={(e) => { flyToCart(e.currentTarget.closest('.tq__res')?.querySelector('.tq__res-img')); add(p.slug, size.id); }}>
                    {ar ? 'أضف للسلة' : 'Add to cart'}
                  </button>
                  <Link href={`/${locale}/shop/${p.slug}`} className="btn btn--secondary">{ar ? 'التفاصيل' : 'Details'}</Link>
                  <button type="button" className="btn btn--ghost" onClick={restart}>{ar ? 'جرّب تاني' : 'Start over'}</button>
                </div>
                {also.length > 0 && (
                  <p className="tq__also caption">
                    {ar ? 'وبعدها في الترتيب: ' : 'Runners-up: '}
                    {also.map((x, i) => (
                      <span key={x.slug}>{i > 0 && (ar ? ' و' : ' and ')}<Link className="link" href={`/${locale}/shop/${x.slug}`}>{x.name[locale]}</Link></span>
                    ))}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
