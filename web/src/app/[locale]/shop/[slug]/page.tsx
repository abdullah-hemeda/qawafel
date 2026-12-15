import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Buy, Gallery } from '@/components/pdp';
import { ProductCard } from '@/components/ProductCard';
import { Band, SpecBar } from '@/components/ui';
import { categories, products, bySlug } from '@/lib/catalog';
import { locales, type Locale } from '@/lib/i18n';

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
  const pairs = products.filter((x) => x.category !== p.category).slice(0, 2).concat(products.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 2));
  const why = ar
    ? [['✋', 'متختار بالإيد', 'بنفرز بنفسنا قبل ما تتعبى.'], ['☀', 'من الموسم', 'من حصاد السنة دي، مش من مخزن قديم.'], ['◇', 'متغلف بعناية', 'علبة محكمة بشريط زخرفة سيوة.'], ['❄', 'بيعيش معاك', '[مدة الحفظ] في مكان بارد وناشف.']]
    : [['✋', 'Hand-picked', 'We sort it ourselves before packing.'], ['☀', 'This season', "From this year's harvest."], ['◇', 'Packed with care', 'Sealed box with a Siwan band.'], ['❄', 'Keeps well', '[Shelf life] in a cool, dry place.']];
  const acc = ar
    ? [['القيمة الغذائية', '[جدول القيمة الغذائية لكل ١٠٠ جم ولكل حصة، بعد ما توصلنا البيانات.]'], ['الأصل والحصاد', `من ${p.origin.ar ?? '[المصدر]'}. [تفاصيل المزرعة والموسم.]`], ['طريقة الحفظ', '[طريقة الحفظ ومدته.]'], ['الشحن والاسترجاع', '[سياسة الشحن والاسترجاع.]']]
    : [['Nutrition', '[Per 100 g and per serving — pending data.]'], ['Origin & harvest', `From ${p.origin.en ?? '[origin]'}. [Farm and season details.]`], ['Storage', '[How to store and for how long.]'], ['Shipping & returns', '[Policy pending.]']];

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
                { label: ar ? 'الأصل' : 'Origin', value: p.origin[locale] ?? (ar ? '[المصدر]' : '[origin]'), color: 'var(--green)' },
                { label: ar ? 'الموسم' : 'Season', value: ar ? '[٢٠٢٦]' : '[2026]', color: 'var(--rust)' },
              ]}
            />
            <p className="body-l">{ar ? '[وصف المنتج: الطعم والقوام وإزاي يتاكل — هيتكتب مع بياناتك.]' : '[Product description — pending client data.]'}</p>
            <Buy p={p} locale={locale} />
          </div>
        </div>

        <section style={{ paddingBlock: 32 }}>
          <h2 className="h1" style={{ marginBlockEnd: 24 }}>{ar ? 'ليه هتحبه' : "Why you'll love it"}</h2>
          <div className="why">
            {why.map(([i, h, d]) => (
              <div key={h} className="reveal"><span style={{ fontSize: 26, color: 'var(--caramel)' }} aria-hidden>{i}</span><h3>{h}</h3><p>{d}</p></div>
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
