import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';

export const metadata: Metadata = { title: 'المساعدة' };

export default async function Help({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const qa = ar
    ? [['shipping', 'بتوصلوا فين وفي قد إيه؟', '[لكل المحافظات. مدة وسعر الشحن لكل محافظة هيتحددوا مع العميل.]'], ['pay', 'إزاي أدفع؟', 'الدفع عند الاستلام أو إنستاباي.'], ['returns', 'لو الطلب فيه مشكلة؟', '[سياسة الاسترجاع والاستبدال.]'], ['store', 'أحفظ التمر والعسل إزاي؟', '[إرشادات الحفظ.]']]
    : [['shipping', 'Where do you deliver and how long?', '[All governorates — times and fees pending.]'], ['pay', 'How can I pay?', 'Cash on delivery or InstaPay.'], ['returns', 'What if something is wrong?', '[Returns policy pending.]'], ['store', 'How do I store dates and honey?', '[Storage guide pending.]']];
  return (
    <div className="container" style={{ paddingBlock: '8px 96px', maxWidth: 860 }}>
      <h1 className="display-l" style={{ marginBlockEnd: 24 }}>{ar ? 'الأسئلة الشائعة' : 'Help & FAQ'}</h1>
      <div className="accordion">
        {qa.map(([id, q, a]) => <details key={id} id={id}><summary>{q}</summary><div className="acc-body">{a}</div></details>)}
      </div>
    </div>
  );
}
