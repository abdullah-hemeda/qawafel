import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Locale } from '@/lib/i18n';

type Doc = { title: string; updated: string; body: [string, string][] };
type Pair = { ar: Doc; en: Doc };

/* TEMPORARY legal copy, to be reviewed by the client before launch. */
const DOCS: Record<string, Pair> = {
  terms: {
    ar: { title: 'الشروط والأحكام', updated: 'آخر تحديث: ديسمبر ٢٠٢٦', body: [
      ['الطلبات', 'لما تطلب من قوافل، بنكلمك نأكد الطلب قبل الشحن. من حقنا نلغي أي طلب لو المنتج خلص أو البيانات مش كاملة، وبنبلغك فورًا.'],
      ['الأسعار', 'كل الأسعار بالجنيه المصري وشاملة الضريبة. مصاريف الشحن بتظهر قبل ما تأكد الطلب، والشحن مجاني للطلبات اللي فوق الحد المكتوب في الموقع.'],
      ['الدفع', 'الدفع عند الاستلام أو تحويل إنستاباي. مش بنطلب بيانات كارت على الموقع.'],
      ['التوصيل', 'مدة التوصيل من يوم لـ ٦ أيام حسب المحافظة. لو حصل تأخير هنكلمك.'],
      ['الاسترجاع', 'لو المنتج وصلك فيه مشكلة، كلمنا خلال ٤٨ ساعة من الاستلام وهنبدّله أو نرجعلك فلوسك.'],
      ['المحتوى', 'الصور والنصوص والشعار ملك قوافل، وماينفعش تتنقل من غير إذن.'],
    ] },
    en: { title: 'Terms and conditions', updated: 'Last updated: December 2026', body: [
      ['Orders', 'We call to confirm every order before shipping. We may cancel an order if an item is out of stock or details are missing, and we will tell you right away.'],
      ['Prices', 'Prices are in Egyptian pounds and include tax. Shipping is shown before you confirm, and orders above the threshold on the site ship free.'],
      ['Payment', 'Cash on delivery or InstaPay transfer. We never ask for card details on the site.'],
      ['Delivery', 'Delivery takes 1 to 6 days depending on your governorate. If anything is delayed, we will call you.'],
      ['Returns', 'If something arrives with a problem, contact us within 48 hours of delivery and we will replace it or refund you.'],
      ['Content', 'Photos, text and the logo belong to Qawafel and may not be reused without permission.'],
    ] },
  },
  privacy: {
    ar: { title: 'سياسة الخصوصية', updated: 'آخر تحديث: ديسمبر ٢٠٢٦', body: [
      ['بنجمع إيه', 'اسمك ورقم موبايلك وعنوانك، علشان نوصّل طلبك بس.'],
      ['بنستخدمها في إيه', 'تأكيد الطلب والتوصيل والرد على أسئلتك. مش بنبعت رسايل دعاية من غير ما توافق.'],
      ['مين بيشوفها', 'شركة الشحن بتاخد الاسم والعنوان والموبايل علشان توصّل الطلب. مش بنبيع بياناتك لأي حد.'],
      ['السلة', 'السلة محفوظة على جهازك بس (في المتصفح)، ومش بتتبعت لينا غير لما تأكد الطلب.'],
      ['حقوقك', 'تقدر تطلب نشوفلك بياناتك أو نمسحها في أي وقت عن طريق واتساب.'],
    ] },
    en: { title: 'Privacy policy', updated: 'Last updated: December 2026', body: [
      ['What we collect', 'Your name, mobile number and address, only to deliver your order.'],
      ['How we use it', 'To confirm and deliver orders and answer your questions. No marketing messages without your consent.'],
      ['Who sees it', 'The courier receives your name, address and phone to deliver. We never sell your data.'],
      ['Your cart', 'Your cart is stored on your device (in the browser) and only reaches us when you place an order.'],
      ['Your rights', 'You can ask us to show or delete your data at any time on WhatsApp.'],
    ] },
  },
};

export function generateStaticParams() {
  return ['ar', 'en'].flatMap((locale) => Object.keys(DOCS).map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  return { title: DOCS[slug]?.[locale]?.title };
}

export default async function Legal({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const d = DOCS[slug]?.[locale];
  if (!d) notFound();
  return (
    <div className="container legal" style={{ paddingBlock: '8px 96px', maxWidth: 820 }}>
      <h1 className="display-l">{d.title}</h1>
      <p className="caption" style={{ marginBlock: '8px 32px' }}>{d.updated}</p>
      {d.body.map(([h, p]) => (
        <section key={h} style={{ marginBlockEnd: 28 }}>
          <h2 className="h2" style={{ fontSize: 26, marginBlockEnd: 8 }}>{h}</h2>
          <p className="body-l" style={{ margin: 0 }}>{p}</p>
        </section>
      ))}
    </div>
  );
}
