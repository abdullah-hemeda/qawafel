'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Photo } from '@/components/ui';
import { useCart } from '@/lib/cart';
import { bySlug } from '@/lib/catalog';
import { money, num, type Locale } from '@/lib/i18n';

const GOVS = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء'];
const toLatin = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\s|-/g, '');

export function Checkout({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const router = useRouter();
  const { lines, subtotal, count, clear } = useCart();
  const [pay, setPay] = useState<'cod' | 'instapay'>('cod');
  const [gov, setGov] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (lines.length === 0)
    return (
      <div className="stack" style={{ alignItems: 'center', gap: 16, paddingBlock: 64, textAlign: 'center' }}>
        <Photo name="guide-basket" alt="" style={{ width: 200, aspectRatio: '.83' }} sizes="200px" />
        <h1 className="h1">{ar ? 'السلة فاضية' : 'Your cart is empty'}</h1>
        <Link href={`/${locale}/shop`} className="btn btn--primary btn--l">{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
      </div>
    );

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const err: Record<string, string> = {};
    if (String(f.get('name')).trim().length < 2) err.name = ar ? 'اكتب اسمك' : 'Enter your name';
    if (!/^01[0125]\d{8}$/.test(toLatin(String(f.get('phone'))))) err.phone = ar ? 'رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ ٠١' : 'Enter an 11-digit Egyptian mobile starting with 01';
    if (!gov) err.gov = ar ? 'اختار المحافظة' : 'Choose a governorate';
    if (String(f.get('address')).trim().length < 6) err.address = ar ? 'اكتب العنوان بالتفصيل' : 'Enter your full address';
    setErrors(err);
    if (Object.keys(err).length) {
      document.getElementById(Object.keys(err)[0])?.focus();
      return;
    }
    setBusy(true);
    // TODO(backend): send order to the store (WhatsApp/email/dashboard) — pending client decision.
    const id = `QW-${Date.now().toString().slice(-5)}`;
    localStorage.setItem('qawafel.lastOrder', JSON.stringify({ id, pay, gov, count, at: Date.now() }));
    clear();
    router.push(`/${locale}/checkout/done`);
  };

  const field = (id: string, label: string, input: React.ReactNode, hint?: string) => (
    <div className="stack" style={{ gap: 6 }}>
      <label htmlFor={id} className="pdp__label">{label}</label>
      {input}
      {errors[id] ? <span role="alert" style={{ color: 'var(--rust)', fontSize: 13 }}>{errors[id]}</span> : hint && <span className="caption" style={{ fontSize: 13 }}>{hint}</span>}
    </div>
  );

  return (
    <form className="checkout" onSubmit={submit} noValidate>
      <div className="stack" style={{ gap: 28 }}>
        <h1 className="display-l">{ar ? 'إتمام الطلب' : 'Checkout'}</h1>
        <fieldset className="co-sec">
          <legend><span className="co-n">{ar ? '١' : '1'}</span>{ar ? 'بياناتك' : 'Your details'}</legend>
          {field('name', ar ? 'الاسم' : 'Name', <input id="name" name="name" className="input" autoComplete="name" aria-invalid={!!errors.name} />)}
          {field('phone', ar ? 'رقم الموبايل' : 'Mobile number', <input id="phone" name="phone" className="input" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01x xxxx xxxx" aria-invalid={!!errors.phone} />, ar ? 'هنكلمك عليه نأكد الطلب قبل الشحن.' : "We'll call to confirm before shipping.")}
        </fieldset>
        <fieldset className="co-sec">
          <legend><span className="co-n">{ar ? '٢' : '2'}</span>{ar ? 'العنوان' : 'Address'}</legend>
          {field('gov', ar ? 'المحافظة' : 'Governorate', (
            <select id="gov" className="input" value={gov} onChange={(e) => setGov(e.target.value)} aria-invalid={!!errors.gov}>
              <option value="">{ar ? 'اختار المحافظة' : 'Choose…'}</option>
              {GOVS.map((g) => <option key={g}>{g}</option>)}
            </select>
          ))}
          {field('area', ar ? 'المنطقة / الحي' : 'Area', <input id="area" name="area" className="input" placeholder={ar ? 'مثلًا: مدينة نصر' : 'e.g. Nasr City'} />)}
          {field('address', ar ? 'العنوان بالتفصيل' : 'Street address', <input id="address" name="address" className="input" autoComplete="street-address" placeholder={ar ? 'الشارع، رقم العمارة، الدور، الشقة' : 'Street, building, floor, flat'} aria-invalid={!!errors.address} />)}
          {field('landmark', ar ? 'علامة مميزة (اختياري)' : 'Landmark (optional)', <input id="landmark" name="landmark" className="input" />)}
          <div className="row co-ship">
            <span>{gov ? (ar ? `الشحن لـ${gov}  |  [٢–٤] أيام` : `Delivery to ${gov} · [2–4] days`) : ar ? 'الشحن: هيتحسب لما تختار المحافظة' : 'Delivery: choose a governorate'}</span>
            <strong>{gov ? money(null, locale) : '—'}</strong>
          </div>
        </fieldset>
        <fieldset className="co-sec">
          <legend><span className="co-n">{ar ? '٣' : '3'}</span>{ar ? 'الدفع' : 'Payment'}</legend>
          {([['cod', ar ? 'الدفع عند الاستلام' : 'Cash on delivery', ar ? 'كاش للمندوب لما الطلب يوصلك' : 'Pay the courier on delivery'], ['instapay', ar ? 'إنستاباي' : 'InstaPay', ar ? 'حوّل واتبعتلنا صورة التحويل على واتساب' : 'Transfer and send us the receipt on WhatsApp']] as const).map(([v, h, s]) => (
            <label key={v} className={`pay ${pay === v ? 'is-on' : ''}`}>
              <input type="radio" name="pay" value={v} checked={pay === v} onChange={() => setPay(v)} />
              <span className="stack"><strong>{h}</strong><span className="caption">{s}</span></span>
            </label>
          ))}
        </fieldset>
      </div>

      <aside className="co-summary">
        <h2 className="h2">{ar ? `طلبك (${num(count, locale)})` : `Your order (${count})`}</h2>
        <ul className="stack" style={{ gap: 12, listStyle: 'none', margin: 0, padding: 0 }}>
          {lines.map((l) => {
            const p = bySlug(l.slug);
            return (
              <li key={l.key} className="row" style={{ gap: 12, justifyContent: 'space-between' }}>
                <span className="row" style={{ gap: 12 }}>
                  <Photo name={p?.image ?? 'guide-tea'} alt="" style={{ width: 56, height: 56, borderRadius: 14 }} sizes="56px" />
                  <span className="stack"><strong style={{ fontSize: 15 }}>{l.box ? (ar ? `صندوق ${num(l.box.size, locale)} علب` : `Box of ${l.box.size}`) : p?.name[locale]}</strong><span className="caption">× {num(l.qty, locale)}</span></span>
                </span>
                <span className="price" style={{ fontSize: 15 }}>{money(p?.price[l.size] ?? null, locale)}</span>
              </li>
            );
          })}
        </ul>
        <hr style={{ border: 0, borderTop: '1px solid var(--line)', width: '100%' }} />
        <div className="row" style={{ justifyContent: 'space-between' }}><span>{ar ? 'المنتجات' : 'Items'}</span><span>{money(subtotal, locale)}</span></div>
        <div className="row" style={{ justifyContent: 'space-between' }}><span>{ar ? 'الشحن' : 'Delivery'}</span><span>{money(null, locale)}</span></div>
        <div className="row" style={{ justifyContent: 'space-between', fontWeight: 600, fontSize: 19 }}><span>{ar ? 'الإجمالي' : 'Total'}</span><span className="price">{money(null, locale)}</span></div>
        <button className="btn btn--primary btn--l btn--block" disabled={busy}>{ar ? 'أكّد الطلب' : 'Place order'}</button>
        <span className="caption" style={{ textAlign: 'center' }}>{ar ? 'مش محتاج تعمل حساب. هنبعتلك تأكيد على واتساب.' : 'No account needed. We confirm on WhatsApp.'}</span>
      </aside>
    </form>
  );
}
