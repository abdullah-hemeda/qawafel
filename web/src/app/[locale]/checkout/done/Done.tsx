'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Photo } from '@/components/ui';
import type { Locale } from '@/lib/i18n';

export function Done({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    try { setId(JSON.parse(localStorage.getItem('qawafel.lastOrder') ?? 'null')?.id ?? null); } catch {}
  }, []);
  const steps = ar ? ['تم استلام الطلب', 'تأكيد بالتليفون', 'في الطريق', 'وصل'] : ['Order received', 'Phone confirmation', 'On the way', 'Delivered'];
  return (
    <div className="stack" style={{ alignItems: 'center', textAlign: 'center', gap: 20, paddingBlock: 32, maxWidth: 520, marginInline: 'auto' }}>
      <Photo name="guide-basket" alt="" style={{ width: 240, aspectRatio: '.83', borderRadius: 28 }} sizes="240px" priority />
      <h1 className="display-l">{ar ? 'وصلنا طلبك، شكرًا!' : 'Thank you, your order is in!'}</h1>
      {id && <p className="body-l" style={{ margin: 0 }}>{ar ? 'رقم الطلب' : 'Order no.'} <strong dir="ltr">#{id}</strong></p>}
      <p className="body-l">{ar ? 'هنكلمك خلال ٢٤ ساعة نأكد معاك ونشحن.' : "We'll call within 24 hours to confirm and ship."}</p>
      <ol className="timeline">
        {steps.map((s, i) => <li key={s} className={i === 0 ? 'is-on' : ''}>{s}</li>)}
      </ol>
      <Link href={`/${locale}/shop`} className="btn btn--secondary btn--l">{ar ? 'كمّل تسوّق' : 'Keep shopping'}</Link>
    </div>
  );
}
