import Link from 'next/link';
import { ExploreDates, HeroScene } from '@/components/home';
import { ProductCard } from '@/components/ProductCard';
import { Photo, SecHead, StitchKhatem } from '@/components/ui';
import { posts } from '@/lib/blog';
import { CATEGORY_META, bySlug, categories, type CategoryId } from '@/lib/catalog';
import { num, t, type Locale } from '@/lib/i18n';

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = t(locale);
  const ar = locale === 'ar';
  const best = ['oil-extra-virgin', 'honey-sidr', 'dates-medjool', 'dates-ajwa'].map((s) => bySlug(s)!);
  const marquee = ar
    ? ['تمر سيوة', 'عسل طبيعي', 'زيت سيناء وسيوة', 'صناديق هدايا', 'الدفع عند الاستلام', 'تمر المدينة']
    : ['Siwa dates', 'Natural honey', 'Sinai & Siwa olive oil', 'Gift boxes', 'Cash on delivery', 'Madina dates'];
  const catImg: Record<CategoryId, string> = { dates: 'dates', honey: 'honey', oil: 'oil' };

  return (
    <>
      <section className="hero container">
        <div className="hero__row">
          <div className="hero__text">
            <span className="badge" style={{ color: 'var(--rust)', padding: '6px 16px' }}>{d.heroKicker}</span>
            <h1 className="display-xl">{d.heroTitle}</h1>
            <p className="body-l" style={{ maxWidth: 440 }}>{d.heroSub}</p>
            <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
              <Link href={`/${locale}/shop`} className="btn btn--primary btn--l">{d.shopNow}</Link>
              <Link href={`/${locale}/box`} className="btn btn--secondary btn--l">{d.buildBox}</Link>
            </div>
            <div className="hero__trust"><span>✓ {d.cod}</span><span>✓ {d.allGov}</span></div>
          </div>
          <HeroScene alt={ar ? 'الدليل ماشي في الصحرا بالجمل وعليه سلال التمر' : 'The guide walking his camel, laden with baskets of dates, across the dunes'} />
        </div>
        <p className="hero__hint" aria-hidden>↓ {d.scrollHint}</p>
      </section>

      <div className="marquee" aria-label={marquee.join('، ')}>
        <div className="marquee__track" aria-hidden>
          {[...marquee, ...marquee].map((m, i) => (
            <span key={i} style={{ display: 'contents' }}>
              <span style={{ color: 'inherit' }}>{m}</span>
              <span aria-hidden>◆</span>
            </span>
          ))}
        </div>
      </div>

      <section className="section container">
        <SecHead kicker={ar ? 'من فين تبدأ؟' : 'Where to start'} title={ar ? 'تسوّق حسب النوع' : 'Shop by kind'} />
        <div className="grid grid--3 grid--stack">
          {categories.map((c) => (
            <Link key={c.id} href={`/${locale}/shop?c=${c.id}`} className="cat-card reveal" style={{ ['--dot' as string]: CATEGORY_META[c.id].color }}>
              <span className="cat-card__dot" />
              <Photo name={catImg[c.id]} alt={c.name[locale]} />
              <h3 className="h2">{c.name[locale]}</h3>
              <span className="caption">{CATEGORY_META[c.id].count[locale]}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingBlockEnd: 24 }}>
        <SecHead kicker={ar ? `${num(7, locale)} أنواع تمر` : '7 kinds of dates'} title={ar ? 'اكتشف الأنواع' : 'Explore the dates'} sub={ar ? 'كل نوع ليه طعمه وقوامه. دوس على أي شريط وهيتفتح.' : 'Each has its own taste and texture. Tap a strip to open it.'} />
        <ExploreDates locale={locale} />
      </section>

      <section className="section container">
        <SecHead kicker={ar ? 'اللي الناس بترجعله' : 'What people come back for'} title={ar ? 'الأكثر طلبًا' : 'Bestsellers'} />
        <div className="grid grid--4">
          {best.map((p) => <ProductCard key={p.slug} p={p} locale={locale} sizes="(max-width: 860px) 45vw, 300px" />)}
        </div>
      </section>

      <section className="container">
        <div className="promo reveal">
          <div className="stack" style={{ gap: 18, alignItems: 'flex-start' }}>
            <p className="kicker" style={{ color: 'var(--amber)' }}>{ar ? 'هدية | تشكيلة' : 'Gift · Mix'}</p>
            <h2 className="display-l" style={{ whiteSpace: 'pre-line' }}>{ar ? 'اعمل صندوقك،\nواملاه باللي تحبه.' : 'Build your box,\nfill it your way.'}</h2>
            <p className="body-l">{ar ? 'صندوق ٤ أو ٦ أو ٩ علب من التمر والعسل والزيت، ومعاه كارت إهداء برسالتك.' : 'A box of 4, 6 or 9 from dates, honey and oil — with a gift card and your message.'}</p>
            <Link href={`/${locale}/box`} className="btn btn--primary btn--l">{ar ? 'ابدأ الصندوق' : 'Start your box'}</Link>
          </div>
          <Photo name="guide-tea" alt={ar ? 'الدليل قاعد بيصب شاي وجنبه تمر وعسل' : 'The guide pouring tea beside dates and honey'} sizes="(max-width: 860px) 90vw, 640px" />
        </div>
      </section>

      <section className="section container" id="siwa">
        <div className="row" style={{ gap: 24, alignItems: 'flex-end', justifyContent: 'space-between', marginBlockEnd: 32 }}>
          <SecHead kicker={ar ? 'من سيوة' : 'From Siwa'} title={ar ? 'إزاي بنختار؟' : 'How we choose'} sub={ar ? 'مش بنشتري من تاجر جملة. بنروح للمزارع، وبندوق، وبنختار.' : "We don't buy from wholesalers. We visit the farms, taste, and choose."} />
          <StitchKhatem size={110} />
        </div>
        <div className="story">
          <div className="story__steps">
            {(ar
              ? [['بنروح للمزرعة', 'بنقعد مع صاحب النخل أو المنحل، ونعرف الموسم كان عامل إزاي.'], ['بندوق ونفرز', 'الحبة اللي مش قد المقام مبتدخلش العلبة.'], ['بنغلّف ونوصّل', 'بنغلّفها كويس، وتوصلك في [المدة] لحد باب البيت.']]
              : [['We visit the farm', 'We sit with the grower and learn how the season went.'], ['We taste and sort', "Anything that isn't up to standard stays out of the box."], ['We pack and deliver', 'Packed with care, at your door in [days].']]
            ).map(([h, p], i) => (
              <div key={h} className="step reveal">
                <span className="step__n">{num(i + 1, locale)}</span>
                <div><h3>{h}</h3><p>{p}</p></div>
              </div>
            ))}
          </div>
          <Photo name="house" alt={ar ? 'بيت سيوي من الكرشيف ونخلة' : 'A Siwan kershef house with a date palm'} className="reveal" sizes="(max-width: 860px) 90vw, 620px" />
        </div>
      </section>

      <section className="container" style={{ paddingBlockEnd: 96 }}>
        <div className="sec-head--split sec-head">
          <SecHead kicker={ar ? 'المدونة' : 'Journal'} title={ar ? 'من دفتر الدليل' : "From the guide's notebook"} />
          <Link href={`/${locale}/blog`} className="chip">{ar ? 'كل المقالات ←' : 'All articles →'}</Link>
        </div>
        <div className="grid grid--3 grid--stack">
          {posts.slice(0, 3).map((p) => (
            <Link key={p.slug} href={`/${locale}/blog/${p.slug}`} className="post reveal">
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
