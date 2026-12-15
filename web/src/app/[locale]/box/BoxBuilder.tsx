'use client';

import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState } from 'react';
import { reduced } from '@/components/motion/Motion';
import { Photo } from '@/components/ui';
import { useCart } from '@/lib/cart';
import { BOX_OFF, BOX_SIZES, boxPrice, bySlug, categories, CATEGORY_META, products, unitPrice, type BoxSize, type CategoryId } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';

const KEY = 'qawafel.box.v2';
const COLS: Record<BoxSize, number> = { 4: 2, 6: 3, 9: 3 };

export function BoxBuilder({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const { addBox } = useCart();
  const [size, setSize] = useState<BoxSize>(6);
  const [tab, setTab] = useState<CategoryId>('dates');
  const [slots, setSlots] = useState<string[]>([]); // fill order = position in the box
  const [note, setNote] = useState('');
  const [wrap, setWrap] = useState(true);
  const [fresh, setFresh] = useState<number | null>(null);
  const side = useRef<HTMLDivElement>(null);
  const inline = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);

  // Keep the box if the page is closed.
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (s && BOX_SIZES.includes(s.size)) {
        setSize(s.size);
        setSlots((s.slots ?? []).filter((x: string) => bySlug(x)).slice(0, s.size));
        setNote(s.note ?? '');
        setWrap(s.wrap ?? true);
      }
    } catch {}
  }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ size, slots, note, wrap })); }, [size, slots, note, wrap]);

  const items = useMemo(() => slots.reduce<Record<string, number>>((m, s) => ({ ...m, [s]: (m[s] ?? 0) + 1 }), {}), [slots]);
  const left = size - slots.length;
  const full = left === 0;
  const price = boxPrice(size, items);

  /** Fly a copy of the jar photo from its row into the box slot (or the mobile tray). */
  const fly = (from: HTMLElement | null | undefined, index: number) => {
    if (!from || reduced()) return;
    const boxes = [side.current, inline.current].filter((b): b is HTMLDivElement => !!b && b.offsetParent !== null);
    let target: DOMRect | undefined;
    for (const b of boxes) {
      const r = b.querySelectorAll<HTMLElement>('.bx__slot')[index]?.getBoundingClientRect();
      if (r && r.top > 0 && r.bottom < innerHeight) { target = r; break; }
    }
    const toTray = !target;
    target ??= tray.current?.getBoundingClientRect();
    if (!target) return;
    const fr = from.getBoundingClientRect();
    const ghost = from.cloneNode(true) as HTMLElement;
    Object.assign(ghost.style, { position: 'fixed', left: `${fr.left}px`, top: `${fr.top}px`, width: `${fr.width}px`, height: `${fr.height}px`, zIndex: '90', pointerEvents: 'none', margin: '0', borderRadius: '16px', overflow: 'hidden' });
    document.body.appendChild(ghost);
    const dx = target.left + target.width / 2 - (fr.left + fr.width / 2);
    const dy = target.top + target.height / 2 - (fr.top + fr.height / 2);
    gsap.timeline({ onComplete: () => ghost.remove() })
      .to(ghost, { x: dx, duration: 0.6, ease: 'power2.inOut' }, 0)
      .to(ghost, { y: dy, duration: 0.6, ease: 'back.in(1.4)' }, 0)
      .to(ghost, { scale: toTray ? 0.35 : target.width / fr.width, rotate: 10, duration: 0.6, ease: 'power2.inOut' }, 0)
      .to(ghost, { opacity: 0, duration: 0.12 }, 0.52);
  };

  const add = (slug: string, from?: HTMLElement | null) => {
    if (full) return;
    fly(from, slots.length);
    setFresh(slots.length);
    setSlots((s) => (s.length < size ? [...s, slug] : s));
  };
  const removeOne = (slug: string) => setSlots((s) => { const i = s.lastIndexOf(slug); return i < 0 ? s : [...s.slice(0, i), ...s.slice(i + 1)]; });
  const removeAt = (i: number) => { setFresh(null); setSlots((s) => [...s.slice(0, i), ...s.slice(i + 1)]); };
  const changeSize = (n: BoxSize) => { setSize(n); setSlots((s) => s.slice(0, n)); };
  const fillForMe = () => {
    const pool = ['dates-medjool', 'honey-sidr', 'dates-ajwa', 'oil-extra-virgin', 'dates-sukkari-rutab', 'honey-barseem', 'dates-siwi', 'honey-mawaleh', 'dates-safawi'];
    setFresh(null);
    setSlots((s) => { const next = [...s]; let i = 0; while (next.length < size) next.push(pool[(s.length + i++) % pool.length]); return next; });
  };
  const checkout = () => { addBox({ size, items, note, wrap }); setSlots([]); setNote(''); };

  // When the box is full, the ribbon and seal land on it.
  useEffect(() => {
    if (!full || reduced()) return;
    [side.current, inline.current].forEach((b) => {
      if (!b) return;
      const q = gsap.utils.selector(b);
      gsap.timeline({ delay: 0.45 })
        .fromTo(q('.bx__ribbon'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'expo.out' })
        .fromTo(q('.bx__seal'), { scale: 0, rotate: -40 }, { scale: 1, rotate: -8, duration: 0.6, ease: 'back.out(2)' }, '-=0.35');
    });
  }, [full]);

  const step = !slots.length ? 1 : !full ? 2 : 3;
  const stepsLabel = ar ? ['اختار المقاس', 'املاه', 'اكتب رسالتك'] : ['Choose size', 'Fill it', 'Add a note'];

  const renderBox = (ref: React.RefObject<HTMLDivElement | null>) => (
    <div className={`bx ${full ? 'is-full' : ''} ${wrap ? 'is-wrap' : ''}`} ref={ref}>
      <div className="bx__head">
        <strong>{ar ? 'صندوقك' : 'Your box'}</strong>
        <span className="bx__count" aria-live="polite">{ar ? `${num(slots.length, locale)} من ${num(size, locale)}` : `${slots.length} of ${size}`}</span>
      </div>
      <div className="bx__tray">
        <div className="bx__grid" style={{ gridTemplateColumns: `repeat(${COLS[size]}, 1fr)` }}>
          {Array.from({ length: size }, (_, i) => {
            const slug = slots[i];
            const p = slug ? bySlug(slug) : null;
            return p ? (
              <button key={`${i}-${slug}`} className={`bx__slot is-filled ${fresh === i ? 'is-new' : ''}`} style={{ ['--shade' as string]: p.shade }} onClick={() => removeAt(i)} aria-label={ar ? `شيل ${p.name.ar} من الصندوق` : `Remove ${p.name.en} from the box`}>
                <Photo name={p.image} alt="" sizes="120px" />
                <span className="bx__name">{p.name[locale]}</span>
                <span className="bx__x" aria-hidden>×</span>
              </button>
            ) : (
              <span key={i} className="bx__slot" aria-hidden><span>{num(i + 1, locale)}</span></span>
            );
          })}
        </div>
        <div className="bx__ribbon" aria-hidden />
        <div className="bx__seal" aria-hidden>{ar ? 'قوافل' : 'Qawafel'}</div>
      </div>
      <div className="bx__actions">
        <button className="chip" onClick={fillForMe} disabled={full}>{ar ? 'املاه لي' : 'Fill it for me'}</button>
        <button className="chip" onClick={() => setSlots([])} disabled={!slots.length}>{ar ? 'فضّي الصندوق' : 'Empty the box'}</button>
      </div>
      <dl className="bx__sum">
        <div><dt>{ar ? 'المنتجات' : 'Items'}</dt><dd>{money(price.gross, locale)}</dd></div>
        {BOX_OFF[size] > 0 && <div className="is-off"><dt>{ar ? `خصم الصندوق ${num(BOX_OFF[size] * 100, locale)}٪` : `Box discount ${BOX_OFF[size] * 100}%`}</dt><dd>− {money(price.off, locale)}</dd></div>}
        <div className="is-total"><dt>{ar ? 'الإجمالي' : 'Total'}</dt><dd>{money(price.total, locale)}</dd></div>
      </dl>
      <button className={`btn btn--primary btn--l btn--block ${full ? 'is-ready' : ''}`} disabled={!full} onClick={checkout}>
        {full ? (ar ? 'أضف الصندوق للسلة' : 'Add box to cart') : ar ? `ضيف ${num(left, locale)} كمان` : `Add ${left} more`}
      </button>
    </div>
  );

  return (
    <div className="bxp">
      <ol className="bxp__steps" aria-label={ar ? 'الخطوات' : 'Steps'}>
        {stepsLabel.map((s, i) => (
          <li key={s} className={i + 1 === step ? 'is-on' : i + 1 < step ? 'is-done' : ''}><span>{num(i + 1, locale)}</span>{s}</li>
        ))}
      </ol>

      <div className="bxp__grid">
        <div className="bxp__main">
          <section className="bxp__sec" aria-labelledby="s1">
            <h2 id="s1" className="h3">{ar ? 'اختار مقاس الصندوق' : 'Choose a box size'}</h2>
            <div className="sizes" role="radiogroup" aria-labelledby="s1">
              {BOX_SIZES.map((n, i) => (
                <button key={n} role="radio" aria-checked={size === n} className="size" onClick={() => changeSize(n)}>
                  <span className="size__dots" style={{ gridTemplateColumns: `repeat(${COLS[n]}, 1fr)` }} aria-hidden>{Array.from({ length: n }, (_, k) => <i key={k} />)}</span>
                  <span className="size__n">{ar ? `${num(n, locale)} علب` : `${n} jars`}</span>
                  <span className="caption">{ar ? ['صغير', 'وسط', 'كبير'][i] : ['Small', 'Medium', 'Large'][i]}</span>
                  {BOX_OFF[n] > 0 && <span className="badge badge--accent">{ar ? `خصم ${num(BOX_OFF[n] * 100, locale)}٪` : `${BOX_OFF[n] * 100}% off`}</span>}
                </button>
              ))}
            </div>
          </section>

          <div className="bxp__inline">{renderBox(inline)}</div>

          <section className="bxp__sec" aria-labelledby="s2">
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <h2 id="s2" className="h3">{ar ? 'املاه باللي تحبه' : 'Fill it with what you like'}</h2>
              <div className="seg seg--s" role="tablist">
                {categories.map((c) => (
                  <button key={c.id} role="tab" aria-selected={tab === c.id} className={`seg__btn ${tab === c.id ? 'is-on' : ''}`} onClick={() => setTab(c.id)}>
                    <span className="seg__dot" style={{ background: CATEGORY_META[c.id].color }} />{c.name[locale]}
                  </button>
                ))}
              </div>
            </div>
            <p className="caption" style={{ margin: 0 }}>{ar ? 'كل علبة في الصندوق ٢٥٠ جم، والزيت ٥٠٠ مل. ولو عايز تشيل علبة، دوس عليها في الصندوق.' : 'Each jar is 250 g, oil is 500 ml. To take one out, tap it in the box.'}</p>
            <ul className="picks">
              {products.filter((p) => p.category === tab).map((p) => {
                const q = items[p.slug] ?? 0;
                return (
                  <li key={p.slug} className={`pick ${q ? 'is-picked' : ''}`} style={{ ['--shade' as string]: p.shade }}>
                    <span className="pick__img"><Photo name={p.image} alt="" sizes="80px" /></span>
                    <span className="pick__txt">
                      <strong>{p.name[locale]}</strong>
                      <span className="caption">{p.taste[locale]}</span>
                      <span className="price">{money(unitPrice(p.slug), locale)}</span>
                    </span>
                    <span className="stepper" role="group" aria-label={p.name[locale]}>
                      <button onClick={() => removeOne(p.slug)} disabled={!q} aria-label={ar ? 'شيل واحدة' : 'Remove one'}>−</button>
                      <output>{num(q, locale)}</output>
                      <button className="plus" onClick={(e) => add(p.slug, e.currentTarget.closest('.pick')?.querySelector<HTMLElement>('.pick__img'))} disabled={full} aria-label={ar ? 'ضيف واحدة' : 'Add one'}>+</button>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="bxp__sec" aria-labelledby="s3">
            <h2 id="s3" className="h3">{ar ? 'كارت الإهداء (اختياري)' : 'Gift card (optional)'}</h2>
            <div className="gift">
              <textarea rows={4} maxLength={180} value={note} onChange={(e) => setNote(e.target.value)} placeholder={ar ? 'اكتب رسالتك هنا…' : 'Write your message…'} className="input" aria-label={ar ? 'رسالة الإهداء' : 'Gift message'} />
              <div className="gift__card" aria-hidden>
                <span className="gift__band" />
                <p>{note || (ar ? 'رسالتك هتظهر هنا.' : 'Your message shows here.')}</p>
                <span className="caption">{ar ? 'مع قوافل' : 'With Qawafel'}</span>
              </div>
            </div>
            <label className="switch">
              <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} />
              <span className="switch__ui" aria-hidden />
              {ar ? 'تغليف بشريط قوافل الملوّن (مجاني)' : 'Qawafel ribbon wrap (free)'}
            </label>
          </section>
        </div>

        <aside className="bxp__side" aria-label={ar ? 'صندوقك' : 'Your box'}>{renderBox(side)}</aside>
      </div>

      {/* Mobile: always-visible tray with progress and the main action */}
      <div className="bx-bar" ref={tray}>
        <div className="bx-bar__dots" aria-hidden>
          {Array.from({ length: size }, (_, i) => <i key={i} style={slots[i] ? { background: bySlug(slots[i])?.shade } : undefined} />)}
        </div>
        <div className="stack" style={{ minWidth: 0, flex: 1 }}>
          <strong>{money(price.total, locale)}</strong>
          <span className="caption">{ar ? `${num(slots.length, locale)} من ${num(size, locale)}` : `${slots.length} of ${size}`}</span>
        </div>
        <button className="btn btn--primary" disabled={!full} onClick={checkout}>
          {full ? (ar ? 'أضف للسلة' : 'Add to cart') : ar ? `فاضل ${num(left, locale)}` : `${left} to go`}
        </button>
      </div>
    </div>
  );
}
