import Link from 'next/link';
import { Hero } from '@/components/home/Hero';
import { BestRail, BoxFill, CategoryPanels, Manifesto, Marquee, Promise, Story } from '@/components/home/Sections';
import { TasteFinder } from '@/components/home/TasteFinder';
import { Photo, SecHead } from '@/components/ui';
import { posts } from '@/lib/blog';
import { num, type Locale } from '@/lib/i18n';

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const marquee = ar
    ? ['المجدول المصري', 'عسل سدر', 'زيت بكر ممتاز', 'صناديق هدايا', 'الدفع عند الاستلام', 'عجوة المدينة', 'شمع عسل']
    : ['Egyptian Medjool', 'Sidr honey', 'Extra virgin olive oil', 'Gift boxes', 'Cash on delivery', 'Ajwa Al-Madina', 'Honeycomb'];

  return (
    <>
      <Hero locale={locale} />
      <Marquee items={marquee} />

      <Manifesto
        kicker={ar ? 'إحنا مين' : 'Who we are'}
        pieces={
          ar
            ? ['إحنا مش تجار جملة.', { img: 'guide-point' }, 'بنروح للنخلة والمنحل والمعصرة بنفسنا،', { img: 'dates' }, 'بندوق ونفرز بإيدينا،', { img: 'honey' }, 'واللي يستاهل بس هو اللي يوصل بيتك.']
            : ["We're not wholesalers.", { img: 'guide-point' }, 'We go to the palm, the hive and the press ourselves,', { img: 'dates' }, 'taste and sort by hand,', { img: 'honey' }, 'and only what deserves it reaches your home.']
        }
      />

      <section className="section container">
        <SecHead kicker={ar ? 'من فين تبدأ؟' : 'Where to start'} title={ar ? 'تسوّق حسب النوع' : 'Shop by kind'} />
        <CategoryPanels locale={locale} />
      </section>

      <section className="section container" style={{ paddingBlockStart: 0 }}>
        <SecHead kicker={ar ? 'محتار تختار إيه؟' : 'Not sure what to pick?'} title={ar ? 'قولنا ذوقك، نقولك تاخد إيه' : 'Tell us your taste, we will pick'} sub={ar ? 'سؤالين بس عن كل نوع، والاختيار بيتغير قدامك.' : 'Two quick questions per kind, and the pick updates as you go.'} />
        <TasteFinder locale={locale} />
      </section>

      <BestRail locale={locale} kicker={ar ? 'اللي الناس بترجعله' : 'What people come back for'} title={ar ? 'الأكثر طلبًا' : 'Bestsellers'} />

      <BoxFill locale={locale} />

      <Story
        locale={locale}
        steps={
          ar
            ? [
                { h: 'بنروح للمزرعة', p: 'بنقعد مع صاحب النخل أو المنحل، ونعرف الموسم كان عامل إزاي قبل ما نشتري حاجة.', img: 'guide-point' },
                { h: 'بندوق ونفرز', p: 'كل دفعة بندوقها. والحبة اللي مش قد المقام مبتدخلش العلبة.', img: 'guide-basket' },
                { h: 'بنغلّف ونوصّل', p: 'بنقفل العلبة كويس، وتوصلك في يوم لـ ٦ أيام حسب محافظتك.', img: 'guide-tea' },
              ]
            : [
                { h: 'We visit the farm', p: 'We sit with the grower and hear how the season went before we buy anything.', img: 'guide-point' },
                { h: 'We taste and sort', p: "Every batch gets tasted. Anything that isn't up to standard stays out of the box.", img: 'guide-basket' },
                { h: 'We pack and deliver', p: 'Sealed with care, at your door in 1 to 6 days depending on where you live.', img: 'guide-tea' },
              ]
        }
      />

      <Promise locale={locale} />

      <section className="section container">
        <div className="sec-head--split sec-head">
          <SecHead kicker={ar ? 'المدونة' : 'Journal'} title={ar ? 'من دفتر الدليل' : "From the guide's notebook"} />
          <Link href={`/${locale}/blog`} className="btn btn--secondary">{ar ? 'كل المقالات' : 'All articles'}</Link>
        </div>
        <div className="grid grid--3 grid--stack">
          {posts.slice(0, 3).map((p) => (
            <Link key={p.slug} href={`/${locale}/blog/${p.slug}`} className="post reveal" data-cursor={ar ? 'اقرا' : 'Read'}>
              <Photo name={p.image} alt="" />
              <span className="badge" style={{ alignSelf: 'flex-start' }}>{p.cat[locale]}</span>
              <h3>{p.title[locale]}</h3>
              <span className="caption">{ar ? `${num(p.minutes, locale)} دقايق قراية` : `${p.minutes} min read`}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
