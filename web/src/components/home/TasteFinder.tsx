'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { bySlug, CATEGORY_META, categories, type CategoryId } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';
import { flyToCart, reduced } from '../motion/Motion';
import { Photo } from '../ui';

type L = { ar: string; en: string };
type Opt = { id: string; label: L; say: L };
type Q = { id: string; pose: string; say: L; q: L; options: Opt[] };

const AMOUNT: Q = {
  id: 'amount', pose: 'guide-q-count',
  say: { ar: 'آخر سؤال، وبعدها أقولك على طول.', en: 'Last one, then I will tell you.' },
  q: { ar: 'هيكفي مين؟', en: 'Who is it for?' },
  options: [
    { id: '0', label: { ar: 'ليا أنا بس', en: 'Just me' }, say: { ar: 'يبقى علبة صغيرة تكفيك.', en: 'A small one will do then.' } },
    { id: '1', label: { ar: 'للبيت كله', en: 'The whole house' }, say: { ar: 'البيت كله؟ نكبّر العلبة.', en: 'The whole house? A bigger one.' } },
    { id: '2', label: { ar: 'عزومة أو عيلة كبيرة', en: 'Guests or a big family' }, say: { ar: 'عزومة! نجيب الكبيرة.', en: 'A gathering! The big one.' } },
  ],
};

/* TEMPORARY questions, written from the tasting notes; the client can tune them. Two questions decide the product, the last one the size. */
const QUESTIONS: Record<CategoryId, Q[]> = {
  dates: [
    { id: 'tex', pose: 'guide-q-taste', say: { ar: 'أول حاجة، التمرة اللي بتعجبك بتبقى عاملة إزاي؟', en: 'First, what is your kind of date like?' }, q: { ar: 'بتحب التمرة تبقى…', en: 'You like your date…' }, options: [
      { id: 'soft', label: { ar: 'طرية وبتدوب', en: 'Soft, melting' }, say: { ar: 'الطري ده عشقي أنا كمان.', en: 'Soft ones are my weakness too.' } },
      { id: 'firm', label: { ar: 'متماسكة وليها قوام', en: 'Firm and chewy' }, say: { ar: 'اللي ليها قوام ليها طعم تاني.', en: 'A firm bite has its own charm.' } },
      { id: 'dry', label: { ar: 'ناشفة شوية ومقرمشة', en: 'Drier, with a crunch' }, say: { ar: 'ذوق أصيل، أحترمه.', en: 'An old-school taste, respect.' } },
    ] },
    { id: 'use', pose: 'guide-q-think', say: { ar: 'طيب، وهتاكله إمتى غالبًا؟', en: 'And when will you eat them?' }, q: { ar: 'هتاكله إمتى؟', en: 'When will you have it?' }, options: [
      { id: 'coffee', label: { ar: 'مع القهوة أو الشاي', en: 'With coffee or tea' }, say: { ar: 'مع القهوة؟ ده أحلى مزاج.', en: 'With coffee? The best mood.' } },
      { id: 'daily', label: { ar: 'سناك كل يوم', en: 'An everyday snack' }, say: { ar: 'سناك صحي ومشبع، تمام.', en: 'A healthy snack, good.' } },
      { id: 'gift', label: { ar: 'للضيوف والهدايا', en: 'For guests and gifts' }, say: { ar: 'للضيوف لازم حاجة تشرّف.', en: 'Guests deserve something special.' } },
      { id: 'health', label: { ar: 'على الريق للصحة', en: 'First thing, for health' }, say: { ar: 'على الريق؟ إنت فاهم.', en: 'On an empty stomach? You know.' } },
    ] },
    AMOUNT,
  ],
  honey: [
    { id: 'taste', pose: 'guide-q-taste-honey', say: { ar: 'أول حاجة، العسل اللي بتحبه طعمه عامل إزاي؟', en: 'First, how do you like your honey to taste?' }, q: { ar: 'بتحب طعم العسل…', en: 'You like honey that is…' }, options: [
      { id: 'light', label: { ar: 'خفيف وفاتح', en: 'Light and mild' }, say: { ar: 'الخفيف بيحلّي أي حاجة.', en: 'Light honey sweetens anything.' } },
      { id: 'bold', label: { ar: 'قوي وغامق', en: 'Bold and dark' }, say: { ar: 'القوي ده بتاع الناس الفاهمة.', en: 'Bold is for people who know.' } },
    ] },
    { id: 'use', pose: 'guide-q-think', say: { ar: 'طيب، وهتاكله إزاي؟', en: 'And how will you have it?' }, q: { ar: 'هتاكله إزاي؟', en: 'How will you have it?' }, options: [
      { id: 'daily', label: { ar: 'مع الفطار والشاي', en: 'Breakfast and tea' }, say: { ar: 'مع الفطار، أحلى بداية يوم.', en: 'With breakfast, a sweet start.' } },
      { id: 'spoon', label: { ar: 'معلقة الصبح', en: 'A spoon every morning' }, say: { ar: 'معلقة الصبح عادة حلوة.', en: 'A morning spoon, good habit.' } },
      { id: 'kids', label: { ar: 'للأطفال', en: 'For the kids' }, say: { ar: 'للصغيرين لازم حاجة يحبوها.', en: 'Kids need something they love.' } },
      { id: 'gift', label: { ar: 'هدية لحد غالي', en: 'As a gift' }, say: { ar: 'الهدية لازم تبقى مميزة.', en: 'A gift has to stand out.' } },
    ] },
    AMOUNT,
  ],
  oil: [
    { id: 'use', pose: 'guide-q-taste-oil', say: { ar: 'أول حاجة، هتستخدم الزيت في إيه أكتر؟', en: 'First, what will you use it for most?' }, q: { ar: 'هتستخدمه في…', en: 'You will use it for…' }, options: [
      { id: 'raw', label: { ar: 'السلطة والغمس', en: 'Salads and dipping' }, say: { ar: 'على السلطة؟ يبقى لازم بكر ممتاز.', en: 'Salads? Then it must be extra virgin.' } },
      { id: 'cook', label: { ar: 'الطبخ اليومي', en: 'Everyday cooking' }, say: { ar: 'للطبخ عايز حاجة تستحمل.', en: 'Cooking needs something sturdy.' } },
      { id: 'both', label: { ar: 'الاتنين', en: 'Both' }, say: { ar: 'واحد يعمل كل حاجة، ماشي.', en: 'One for everything, sure.' } },
    ] },
    { id: 'taste', pose: 'guide-q-think', say: { ar: 'طيب، والطعم؟', en: 'And the taste?' }, q: { ar: 'بتحب طعمه…', en: 'You like it…' }, options: [
      { id: 'bold', label: { ar: 'أخضر وفيه حرقة', en: 'Green and peppery' }, say: { ar: 'الحرقة دي علامة زيت طازة.', en: 'That pepper means fresh oil.' } },
      { id: 'mild', label: { ar: 'هادي', en: 'Mild' }, say: { ar: 'الهادي مريح لكل البيت.', en: 'Mild suits the whole house.' } },
    ] },
    AMOUNT,
  ],
};

/* The pick for every combination of the two taste questions. */
const PICK: Record<CategoryId, (a: Record<string, string>) => string> = {
  dates: ({ tex, use }) =>
    tex === 'dry' ? 'dates-saqei'
      : use === 'gift' ? 'dates-medjool'
        : use === 'health' ? (tex === 'soft' ? 'dates-ajwa' : 'dates-safawi')
          : use === 'coffee' ? (tex === 'soft' ? 'dates-sukkari-rutab' : 'dates-mufattal')
            : tex === 'soft' ? 'dates-siwi' : 'dates-safawi',
  honey: ({ taste, use }) =>
    ({ light: { daily: 'honey-barseem', spoon: 'honey-mawaleh', kids: 'honey-nuts', gift: 'honey-comb' },
       bold: { daily: 'honey-athl', spoon: 'honey-nigella', kids: 'honey-athl', gift: 'honey-sidr' } } as Record<string, Record<string, string>>)[taste]?.[use] ?? 'honey-barseem',
  oil: ({ use, taste }) => (use === 'raw' || (use === 'both' && taste === 'bold') ? 'oil-extra-virgin' : 'oil-virgin'),
};

const POSES = ['guide-q-wave', 'guide-q-taste', 'guide-q-taste-honey', 'guide-q-taste-oil', 'guide-q-think', 'guide-q-heart', 'guide-q-count', 'guide-q-shh', 'guide-q-dates', 'guide-q-honey', 'guide-q-oil'];
const WELCOME: L = { ar: 'أهلًا بيك! أنا دليلك في قوافل. قولي نفسك في إيه، وأنا أختارلك على ذوقك.', en: 'Welcome! I am your Qawafel guide. Tell me what you fancy and I will pick for you.' };
const KIND_SAY: Record<CategoryId, L> = {
  dates: { ar: 'تمر؟ ده ملعبي. يلا بينا.', en: 'Dates? My home ground. Let us go.' },
  honey: { ar: 'عسل؟ اختيار يحلّي اليوم.', en: 'Honey? A sweet choice.' },
  oil: { ar: 'زيت زيتون؟ عندي اللي يفرّحك.', en: 'Olive oil? I have just the thing.' },
};

type Talk = { pose: string; say: L; mood?: 'react' | 'wait' | 'win' };
const OUT = 200; // ms the old step takes to leave
const REACT = 650; // ms the guide reacts to an answer before the next question

/** "What suits you": the guide asks three short questions, reacts to every answer, then reveals the pick. */
export function TasteFinder({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const [cat, setCat] = useState<CategoryId | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0); // 0 = kind, 1..n = questions, n+1 = result
  const [phase, setPhase] = useState<'idle' | 'out' | 'wait'>('idle');
  const [talk, setTalk] = useState<Talk>({ pose: POSES[0], say: WELCOME });
  const [warm, setWarm] = useState(false);
  const { add } = useCart();
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const busy = phase !== 'idle';

  // Load every pose before the visitor reaches the section, so a pose change is never an empty frame.
  useEffect(() => {
    const el = root.current;
    const list = timers.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setWarm(true); io.disconnect(); } }, { rootMargin: '900px 0px' });
    io.observe(el);
    return () => { io.disconnect(); list.forEach(clearTimeout); };
  }, []);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, reduced() ? Math.min(ms, 120) : ms)); };
  const qs = cat ? QUESTIONS[cat] : [];
  const total = 1 + (cat ? qs.length : 3);
  const done = cat !== null && step > qs.length;

  /** Fade the current step out, then show step n with the guide's line for it. */
  const show = (n: number, c: CategoryId | null = cat, t?: Talk) => {
    setPhase('out');
    later(() => {
      setStep(n);
      setPhase('idle');
      const nq = c && n >= 1 ? QUESTIONS[c][n - 1] : null;
      setTalk(t ?? (nq ? { pose: nq.pose, say: nq.say } : { pose: POSES[0], say: WELCOME }));
    }, OUT);
  };

  const pickCat = (c: CategoryId) => {
    if (busy) return;
    setCat(c); setAnswers({});
    setTalk({ pose: 'guide-q-heart', say: KIND_SAY[c], mood: 'react' });
    later(() => show(1, c), REACT);
  };

  const answer = (aq: Q, o: Opt) => {
    if (busy) return;
    setAnswers((a) => ({ ...a, [aq.id]: o.id }));
    setTalk({ pose: 'guide-q-heart', say: o.say, mood: 'react' });
    if (step < qs.length) { later(() => show(step + 1), REACT); return; }
    // The last answer: a moment of suspense, then the reveal.
    later(() => {
      setPhase('wait');
      setTalk({ pose: 'guide-q-shh', say: { ar: 'استنى… عندي حاجة على مزاجك بالظبط.', en: 'Wait… I have exactly the one for you.' }, mood: 'wait' });
    }, REACT);
    later(() => {
      show(step + 1, cat, { pose: `guide-q-${cat}`, say: { ar: 'اتفضل! دي اللي هتحبها.', en: 'Here you go! This is the one.' }, mood: 'win' });
    }, REACT + 1700);
  };

  const restart = () => { setAnswers({}); show(0, null); later(() => setCat(null), OUT); };
  const back = () => {
    if (busy) return;
    if (done || step === 1) return restart();
    show(step - 1);
  };

  const meta = cat ? CATEGORY_META[cat] : null;
  const p = done && cat ? bySlug(PICK[cat](answers)) ?? null : null;
  const size = p ? p.sizes[Math.min(Number(answers.amount ?? 1), p.sizes.length - 1)] : null;
  const letters = ar ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
  const q = cat && step >= 1 && step <= qs.length ? qs[step - 1] : null;
  const next = phase === 'wait' ? 'wait' : done ? 'res' : q ? `q${step}` : 'kind';
  const lastView = useRef(next);
  const shown = phase === 'out' ? lastView.current : next;
  lastView.current = shown;

  return (
    <div ref={root} className={`tq is-${talk.mood ?? 'talk'}`} style={{ ['--tint' as string]: meta?.tint ?? '#F4E6D2', ['--dot' as string]: meta?.color ?? 'var(--rust)' }}>
      <aside className="tq__stage" aria-live="polite">
        <div className="tq__arch" aria-hidden />
        <div className="tq__bubble">
          <span className="tq__who"><i aria-hidden />{ar ? 'دليل قوافل' : 'Qawafel guide'}</span>
          <p key={talk.say.en}>{talk.say[locale]}</p>
          {phase === 'wait' && <span className="tq__dots" aria-hidden><i /><i /><i /></span>}
        </div>
        <div className="tq__poses" aria-hidden>
          {(warm ? POSES : POSES.slice(0, 1)).map((n) => (
            <Photo key={n} name={n} alt="" priority={warm} className={`tq__pose ${talk.pose === n ? 'is-on' : ''}`} sizes="(max-width: 860px) 30vw, 300px" />
          ))}
          <span className="tq__floor" />
        </div>
        <div className="tq__burst" aria-hidden>{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ ['--a' as string]: `${(k / 14) * 360}deg`, ['--d' as string]: `${110 + (k % 3) * 40}px` }} />)}</div>
      </aside>

      <div className="tq__main">
        <div className="tq__top">
          <button type="button" className="tq__back" onClick={back} disabled={step === 0 || busy} aria-label={ar ? 'رجوع' : 'Back'}>
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden style={{ transform: ar ? undefined : 'scaleX(-1)' }}><path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <ol className="tq__steps" aria-label={ar ? 'الخطوات' : 'Steps'}>
            {Array.from({ length: total }, (_, i) => (
              <li key={i} className={i < step || done ? 'is-done' : i === step ? 'is-on' : ''}><span /></li>
            ))}
          </ol>
          <span className="tq__count caption">
            {done ? (ar ? 'النتيجة' : 'Your pick') : ar ? `${num(Math.min(step + 1, total), locale)} من ${num(total, locale)}` : `${Math.min(step + 1, total)} of ${total}`}
          </span>
        </div>

        <div className={`tq__body ${phase === 'out' ? 'is-out' : ''}`}>
          <div className="tq__view" key={shown}>
            {shown === 'wait' && (
              <div className="tq__wait">
                <div className="tq__spin" aria-hidden>{categories.map((c) => <Photo key={c.id} name={`cut-${c.id}`} alt="" sizes="160px" />)}</div>
                <p className="tq__q">{ar ? 'بنجهّز اختيارك…' : 'Preparing your pick…'}</p>
              </div>
            )}

            {shown === 'kind' && (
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

            {q && shown.startsWith('q') && (
              <>
                <h3 className="tq__q">{q.q[locale]}</h3>
                <div className={`tq__opts ${q.options.length === 4 ? 'tq__opts--4' : ''}`}>
                  {q.options.map((o, i) => (
                    <button key={o.id} type="button" className={`tq__opt ${answers[q.id] === o.id ? 'is-on' : ''}`} aria-pressed={answers[q.id] === o.id} onClick={() => answer(q, o)}>
                      <span className="tq__letter">{letters[i]}</span>
                      <span>{o.label[locale]}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {shown === 'res' && p && cat && size && (
              <div className="tq__res">
                <div className="tq__res-pic">
                  <Photo name={`cut-${cat}`} alt="" className="tq__res-img" sizes="(max-width: 860px) 60vw, 320px" />
                </div>
                <div className="tq__res-copy">
                  <span className="tq__tag">{ar ? 'اختيارنا ليك' : 'Picked for you'}</span>
                  <h3 className="tq__name">{p.name[locale]}</h3>
                  <p className="tq__taste">{p.taste[locale]}</p>
                  <p className="tq__price"><span>{size.label[locale]}</span><strong>{money(p.price[size.id], locale)}</strong></p>
                  <div className="tq__actions">
                    <button className="btn btn--primary" onClick={(e) => { flyToCart(e.currentTarget.closest('.tq__res')?.querySelector('.tq__res-img')); add(p.slug, size.id); }}>
                      {ar ? 'أضف للسلة' : 'Add to cart'}
                    </button>
                    <Link href={`/${locale}/shop/${p.slug}`} className="btn btn--secondary">{ar ? 'التفاصيل' : 'Details'}</Link>
                  </div>
                  <button type="button" className="tq__again" onClick={restart}>{ar ? 'جرّب تاني' : 'Start over'}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
