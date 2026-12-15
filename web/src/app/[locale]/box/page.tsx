import type { Metadata } from 'next';
import { Split } from '@/components/ui';
import type { Locale } from '@/lib/i18n';
import { BoxBuilder } from './BoxBuilder';

export const metadata: Metadata = { title: 'اعمل صندوقك' };

export default async function Box({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  return (
    <div className="container box-page">
      <section className="box-head">
        <div className="stack" style={{ gap: 14 }}>
          <p className="kicker reveal">{ar ? 'هدية أو ليك' : 'A gift, or for you'}</p>
          <Split as="h1" text={ar ? 'اعمل صندوقك' : 'Build your box'} className="display-xl" />
          <p className="body-l reveal" style={{ maxWidth: 560 }}>{ar ? 'اختار المقاس، واملاه من التمر والعسل والزيت، واكتب رسالتك. الصندوق الوسط عليه خصم ٥٪ والكبير ١٠٪.' : 'Pick a size, fill it with dates, honey and oil, and add your note. Medium is 5% off, large is 10% off.'}</p>
        </div>
      </section>
      <BoxBuilder locale={locale} />
    </div>
  );
}
