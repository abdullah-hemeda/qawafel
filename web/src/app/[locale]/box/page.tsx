import type { Metadata } from 'next';
import { Photo } from '@/components/ui';
import type { Locale } from '@/lib/i18n';
import { BoxBuilder } from './BoxBuilder';

export const metadata: Metadata = { title: 'اعمل صندوقك' };

export default async function Box({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  return (
    <div className="container" style={{ paddingBlockEnd: 96 }}>
      <section className="box-head">
        <div className="stack" style={{ gap: 12 }}>
          <p className="kicker">{ar ? 'هدية | تشكيلة' : 'Gift · Mix'}</p>
          <h1 className="display-xl">{ar ? 'اعمل صندوقك' : 'Build your box'}</h1>
          <p className="body-l" style={{ maxWidth: 620 }}>{ar ? 'اختار مقاس الصندوق، واملاه من التمر والعسل والزيت زي ما تحب. وتقدر تكتب رسالة على كارت الإهداء.' : 'Pick a size, fill it with dates, honey and oil, and add a gift message.'}</p>
        </div>
        <Photo name="guide-tea" alt={ar ? 'الدليل بيصب شاي' : 'The guide pouring tea'} className="box-head__img" sizes="(max-width: 860px) 90vw, 420px" priority />
      </section>
      <BoxBuilder locale={locale} />
    </div>
  );
}
