import Link from 'next/link';
import { AskGuide } from '@/components/home/AskGuide';
import { Hero } from '@/components/home/Hero';
import { BestRail, BoxFill, CategoryPanels, Journey, Marquee, Origins, Promise } from '@/components/home/Sections';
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

      <AskGuide locale={locale} />

      <Origins locale={locale} />

      <section className="section container">
        <SecHead kicker={ar ? 'من فين تبدأ؟' : 'Where to start'} title={ar ? 'تسوّق حسب النوع' : 'Shop by kind'} />
        <CategoryPanels locale={locale} />
      </section>

      <section className="section container" style={{ paddingBlockStart: 0 }}>
        <SecHead kicker={ar ? 'محتار تختار إيه؟' : 'Not sure what to pick?'} title={ar ? 'قولنا ذوقك، نقولك تاخد إيه' : 'Tell us your taste, we will pick'} sub={ar ? 'جاوب على كام سؤال مع دليلنا، وفي الآخر هيطلعلك أنسب حاجة ليك.' : 'Answer a few questions with our guide, and he will reveal your best match.'} />
        <TasteFinder locale={locale} />
      </section>

      <BestRail locale={locale} kicker={ar ? 'اللي الناس بترجعله' : 'What people come back for'} title={ar ? 'الأكثر طلبًا' : 'Bestsellers'} />

      <BoxFill locale={locale} />

      <Journey locale={locale} />

      <Promise locale={locale} />

      <section className="section container">
        <div className="sec-head--split sec-head">
          <SecHead kicker={ar ? 'المدونة' : 'Journal'} title={ar ? 'من دفتر الدليل' : "From the guide's notebook"} />
          <Link href={`/${locale}/blog`} className="btn btn--secondary">{ar ? 'كل المقالات' : 'All articles'}</Link>
        </div>
        <div className="grid grid--3 grid--stack">
          {posts.slice(0, 3).map((p) => (
            <Link key={p.slug} href={`/${locale}/blog/${p.slug}`} className="post post--home reveal" data-cursor={ar ? 'اقرا' : 'Read'}>
              <Photo name={p.image.replace(/^cut-/, '')} alt="" />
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
