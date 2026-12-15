import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';

export const metadata: Metadata = { title: 'المساعدة' };

export default async function Help({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const qa = ar
    ? [
        ['shipping', 'بتوصلوا فين وفي قد إيه؟', 'بنوصل لكل المحافظات. القاهرة والجيزة والقليوبية في يوم أو يومين بـ ٦٠ ج.م، الدلتا والقناة في ٢ لـ ٣ أيام بـ ٧٥ ج.م، الصعيد في ٣ لـ ٤ أيام بـ ٩٠ ج.م، والمحافظات الحدودية في ٤ لـ ٦ أيام بـ ١١٠ ج.م. ولو طلبك فوق ١٢٠٠ ج.م الشحن مجاني.'],
        ['pay', 'إزاي أدفع؟', 'الدفع عند الاستلام كاش للمندوب، أو إنستاباي وتبعتلنا صورة التحويل على واتساب.'],
        ['returns', 'لو الطلب فيه مشكلة؟', 'صوّر المشكلة وابعتها لنا على واتساب في خلال ٤٨ ساعة من الاستلام، وهنبدّل لك أو نرجّع فلوسك.'],
        ['store', 'أحفظ التمر والعسل إزاي؟', 'التمر في علبة مقفولة في مكان بارد، والطري منه في التلاجة. العسل بعيد عن الشمس، ولو جمد حطه في مية دافية. الزيت في مكان ضلمة بعيد عن البوتاجاز.'],
      ]
    : [
        ['shipping', 'Where do you deliver and how long?', 'Everywhere in Egypt. Greater Cairo in 1 to 2 days for EGP 60, Delta and Canal in 2 to 3 days for EGP 75, Upper Egypt in 3 to 4 days for EGP 90, frontier governorates in 4 to 6 days for EGP 110. Orders over EGP 1,200 ship free.'],
        ['pay', 'How can I pay?', 'Cash to the courier on delivery, or InstaPay with a screenshot of the transfer on WhatsApp.'],
        ['returns', 'What if something is wrong?', 'Send us a photo on WhatsApp within 48 hours of delivery and we will replace it or refund you.'],
        ['store', 'How do I store dates and honey?', 'Dates in a sealed box somewhere cool, soft ones in the fridge. Honey out of the sun; if it crystallises, warm the jar in water. Oil somewhere dark, away from the stove.'],
      ];
  return (
    <div className="container" style={{ paddingBlock: '8px 96px', maxWidth: 860 }}>
      <h1 className="display-l" style={{ marginBlockEnd: 24 }}>{ar ? 'الأسئلة الشائعة' : 'Help & FAQ'}</h1>
      <div className="accordion">
        {qa.map(([id, q, a]) => <details key={id} id={id}><summary>{q}</summary><div className="acc-body">{a}</div></details>)}
      </div>
    </div>
  );
}
