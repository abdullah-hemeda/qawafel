import type { Metadata } from 'next';
import Link from 'next/link';
import { Journey, Promise } from '@/components/home/Sections';
import { Photo, Split } from '@/components/ui';
import type { Locale } from '@/lib/i18n';

export const metadata: Metadata = { title: 'حكايتنا' };

export default async function About({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const values = ar
    ? [
        ['بنعرف اللي بنشتري منه', 'بنتعامل مع نفس المزارع والمناحل كل موسم، وبنعرف أصحابها بالاسم.'],
        ['من الموسم بس', 'مفيش مخزن قديم. اللي بيوصلك من حصاد السنة دي.'],
        ['بالإيد مش بالجملة', 'كل دفعة بتتفرز وتتدوق قبل ما تتعبى، والحبة اللي مش قد المقام برا.'],
        ['تدفع لما تستلم', 'شوف المنتج بعينك الأول، وبعدين ادفع. ولو فيه مشكلة بنبدّله.'],
      ]
    : [
        ['We know who we buy from', 'The same farms and apiaries every season, and we know their owners by name.'],
        ['Only this season', 'No old stock. What reaches you is from this year’s harvest.'],
        ['By hand, not in bulk', 'Every batch is sorted and tasted before packing.'],
        ['Pay on delivery', 'See it with your own eyes first, then pay. If anything is wrong, we replace it.'],
      ];
  return (
    <>
      <section className="ab-hero container">
        <div className="ab-hero__copy">
          <p className="kicker reveal">{ar ? 'حكايتنا' : 'Our story'}</p>
          <Split as="h1" text={ar ? 'إحنا قوافل.' : 'We are Qawafel.'} className="display-xl" />
          <p className="body-l reveal">
            {ar
              ? 'زمان، القوافل كانت بتشيل أطيب حاجة في البلد وتوصّلها لكل بيت. إحنا بنعمل نفس الحكاية بس بطريقة النهارده: بنروح للنخلة والمنحل والمعصرة بنفسنا، ونختار، ونوصّل لحد بابك.'
              : 'Caravans once carried the best of the land to every home. We do the same, the modern way: we go to the palm, the hive and the press ourselves, choose, and deliver to your door.'}
          </p>
          <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
            <Link href={`/${locale}/shop`} className="btn btn--primary btn--l" data-magnetic>{ar ? 'تسوّق دلوقتي' : 'Shop now'}</Link>
            <Link href={`/${locale}/box`} className="btn btn--secondary btn--l" data-magnetic>{ar ? 'اعمل صندوقك' : 'Build a box'}</Link>
          </div>
        </div>
        <div className="ab-hero__art" aria-hidden>
          <span className="ab-hero__disc" />
          <Photo name="guide-camel" alt="" className="ab-hero__guide" priority sizes="(max-width: 860px) 80vw, 520px" />
        </div>
      </section>

      <section className="section container ab-name">
        <p className="kicker">{ar ? 'ليه الاسم ده؟' : 'Why the name?'}</p>
        <p className="ab-quote">
          {ar
            ? '«القافلة مكانتش بتشيل أي حاجة. كانت بتشيل اللي يستاهل المشوار.»'
            : '“A caravan never carried just anything. It carried what was worth the journey.”'}
        </p>
      </section>

      <section className="container ab-values">
        {values.map(([h, p], k) => (
          <div key={h} className="ab-value reveal">
            <span className="ab-value__n">{(ar ? ['١', '٢', '٣', '٤'] : ['1', '2', '3', '4'])[k]}</span>
            <h3>{h}</h3>
            <p>{p}</p>
          </div>
        ))}
      </section>

      <Journey locale={locale} id="journey" />

      <Promise locale={locale} />

      <section className="section container">
        <div className="ab-cta">
          <div>
            <h2 className="h1">{ar ? 'جرّب بنفسك.' : 'Taste it yourself.'}</h2>
            <p className="body-l">{ar ? 'ابدأ بعلبة صغيرة، ولو معجبتكش رجّعها.' : 'Start with a small box. If you do not love it, send it back.'}</p>
          </div>
          <Link href={`/${locale}/shop`} className="btn btn--amber btn--l" data-magnetic>{ar ? 'شوف المنتجات' : 'See the products'}</Link>
          <Photo name="guide-q-wave" alt="" className="ab-cta__guide" sizes="260px" />
        </div>
      </section>
    </>
  );
}
