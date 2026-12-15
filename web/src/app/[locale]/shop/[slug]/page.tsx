import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Buy, Gallery } from '@/components/pdp';
import { ProductCard } from '@/components/ProductCard';
import { Band, SpecBar, WhyIcon } from '@/components/ui';
import { bySlug, categories, fromPrice, products } from '@/lib/catalog';
import { locales, money, type Locale } from '@/lib/i18n';

export const generateStaticParams = () => locales.flatMap((locale) => products.map((p) => ({ locale, slug: p.slug })));

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = bySlug(slug);
  return { title: p?.name[locale] };
}

export default async function PDP({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const p = bySlug(slug);
  if (!p) notFound();
  const ar = locale === 'ar';
  const cat = categories.find((c) => c.id === p.category)!;
  const def = p.sizes[Math.min(1, p.sizes.length - 1)];
  // pair with the bestsellers of the other two categories, then two siblings
  const pairs = products.filter((x) => x.category !== p.category && x.best).slice(0, 2).concat(products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 2));
  const why: [string, string, string][] = ar
    ? [['hand', 'متختار بالإيد', 'بنفرز بنفسنا قبل ما يتعبى.'], ['sun', 'من الموسم', 'من حصاد السنة دي، مش من مخزن قديم.'], ['box', 'متغلف بعناية', 'علبة محكمة بشريط من زخرفة سيوة.'], ['leaf', 'بيعيش معاك', p.category === 'oil' ? 'سنة ونص في مكان ضلمة وبارد.' : p.category === 'honey' ? 'سنتين وأكتر بعيد عن الشمس.' : '٦ شهور في التلاجة، وسنة في الفريزر.']]
    : [['hand', 'Hand-picked', 'We sort it ourselves before packing.'], ['sun', 'This season', "From this year's harvest, not old stock."], ['box', 'Packed with care', 'Sealed with a band of Siwan pattern.'], ['leaf', 'Keeps well', p.category === 'oil' ? '18 months somewhere dark and cool.' : p.category === 'honey' ? 'Two years and more, out of the sun.' : '6 months in the fridge, a year in the freezer.']];
  const acc = ar
    ? [['عن المنتج', `${p.taste.ar}. ${p.desc.ar}`], ['الأصل', p.origin.ar ? `من ${p.origin.ar}. بنشتري من نفس المزارع والمناحل كل موسم.` : 'من مناحل بنتعامل معاها كل موسم، وبنعرف أصحابها.'], ['الشحن والاسترجاع', 'بنوصل لكل المحافظات في يوم لـ ٦ أيام. لو فيه مشكلة في الطلب، ابعتلنا صورة على واتساب خلال ٤٨ ساعة ونبدّله.']]
    : [['About', `${p.taste.en}. ${p.desc.en}`], ['Origin', p.origin.en ? `From ${p.origin.en}. We buy from the same farms and apiaries every season.` : 'From apiaries we work with every season and know by name.'], ['Delivery & returns', 'We deliver across Egypt in 1 to 6 days. If anything is wrong, send us a photo on WhatsApp within 48 hours and we will replace it.']];

  return (
    <div className="pdp-page">
      <div className="container">
        <nav className="caption" aria-label={ar ? 'المسار' : 'Breadcrumb'} style={{ marginBlock: 8 }}>
          <Link href={`/${locale}`}>{ar ? 'الرئيسية' : 'Home'}</Link> / <Link href={`/${locale}/shop?c=${p.category}`}>{cat.name[locale]}</Link> / <span>{p.name[locale]}</span>
        </nav>
        <div className="pdp">
          <div className="pdp__gallery">
            <Gallery p={p} locale={locale} />
          </div>
          <div className="pdp__info">
            <div className="row" style={{ gap: 8 }}>
              <span className={`badge badge--${p.category}`}>{cat.name[locale]}</span>
              {p.origin[locale] && <span className="badge">{p.origin[locale]}</span>}
            </div>
            <h1 className="display-l">{p.name[locale]}</h1>
            <SpecBar
              items={[
                { label: ar ? 'الوزن' : 'Weight', value: def.label[locale], color: 'var(--caramel)' },
                { label: ar ? 'يبدأ من' : 'From', value: money(fromPrice(p), locale), color: 'var(--green)' },
                { label: ar ? 'الموسم' : 'Season', value: ar ? '٢٠٢٦' : '2026', color: 'var(--rust)' },
              ]}
            />
            <p className="body-l"><strong style={{ color: 'var(--ink)' }}>{p.taste[locale]}.</strong> {p.desc[locale]}</p>
            <Buy p={p} locale={locale} />
          </div>
        </div>

        <section style={{ paddingBlock: 32 }}>
          <h2 className="h1" style={{ marginBlockEnd: 24 }}>{ar ? 'ليه هتحبه' : "Why you'll love it"}</h2>
          <div className="why">
            {why.map(([i, h, d]) => (
              <div key={h} className="reveal"><WhyIcon name={i} /><h3>{h}</h3><p>{d}</p></div>
            ))}
          </div>
          <div className="accordion" style={{ marginBlockStart: 24 }}>
            {acc.map(([h, b]) => (
              <details key={h}><summary>{h}</summary><div className="acc-body">{b}</div></details>
            ))}
          </div>
        </section>
      </div>
      <Band />
      <section className="section container">
        <h2 className="h1" style={{ marginBlockEnd: 24 }}>{ar ? 'يتاكل مع' : 'Goes well with'}</h2>
        <div className="grid grid--4">{pairs.map((x) => <ProductCard key={x.slug} p={x} locale={locale} />)}</div>
      </section>
    </div>
  );
}
