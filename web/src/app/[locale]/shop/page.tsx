import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { Photo } from '@/components/ui';
import { categories, products, type CategoryId } from '@/lib/catalog';
import { num, type Locale } from '@/lib/i18n';

export const metadata: Metadata = { title: 'المتجر' };

type SP = Promise<{ c?: string; o?: string }>;

export default async function Shop({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: SP }) {
  const { locale } = await params;
  const { c, o } = await searchParams;
  const ar = locale === 'ar';
  const cat = categories.find((x) => x.id === c)?.id as CategoryId | undefined;
  let list = cat ? products.filter((p) => p.category === cat) : products;
  const origins = Array.from(new Set(list.map((p) => p.origin[locale]).filter(Boolean))) as string[];
  if (o) list = list.filter((p) => p.origin[locale] === o);
  const q = (next: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { c: cat, o, ...next };
    Object.entries(merged).forEach(([k, v]) => v && sp.set(k, v));
    const s = sp.toString();
    return `/${locale}/shop${s ? `?${s}` : ''}`;
  };
  const title = cat ? categories.find((x) => x.id === cat)!.name[locale] : ar ? 'المتجر' : 'Shop';

  return (
    <div className="container" style={{ paddingBlockEnd: 96 }}>
      <section className="shop-head">
        <div className="stack" style={{ gap: 10 }}>
          <nav className="caption" aria-label={ar ? 'المسار' : 'Breadcrumb'}>
            <Link href={`/${locale}`}>{ar ? 'الرئيسية' : 'Home'}</Link> / <span>{title}</span>
          </nav>
          <h1 className="display-l">{title}</h1>
          <p className="body-l">
            {ar ? `${num(list.length, locale)} منتج من سيوة وسيناء والمدينة. مش عارف تختار؟ ` : `${list.length} products from Siwa, Sinai and Madina. Can't decide? `}
            <Link href={`/${locale}/box`} style={{ color: 'var(--rust)', fontWeight: 600 }}>{ar ? 'جرّب «اعمل صندوقك».' : 'Build your own box.'}</Link>
          </p>
        </div>
        <Photo name="guide-point" alt="" className="shop-head__guide" sizes="200px" />
      </section>

      <div className="shop-bar">
        <div className="row" style={{ gap: 10, flexWrap: 'wrap' }} role="tablist" aria-label={ar ? 'الأقسام' : 'Categories'}>
          <Link href={q({ c: undefined, o: undefined })} className={`chip chip--solid ${!cat ? 'is-active' : ''}`} role="tab" aria-selected={!cat}>{ar ? 'الكل' : 'All'}</Link>
          {categories.map((x) => (
            <Link key={x.id} href={q({ c: x.id, o: undefined })} className={`chip chip--solid ${cat === x.id ? 'is-active' : ''}`} role="tab" aria-selected={cat === x.id}>{x.name[locale]}</Link>
          ))}
          <Link href={`/${locale}/box`} className="chip">{ar ? 'الهدايا' : 'Gifts'}</Link>
        </div>
        {origins.length > 1 && (
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }} aria-label={ar ? 'الأصل' : 'Origin'}>
            <span className="caption">{ar ? 'الأصل:' : 'Origin:'}</span>
            {origins.map((x) => (
              <Link key={x} href={q({ o: o === x ? undefined : x })} className={`chip ${o === x ? 'is-active' : ''}`} aria-pressed={o === x}>{x}</Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid--4">
        {list.map((p) => <ProductCard key={p.slug} p={p} locale={locale} sizes="(max-width: 860px) 45vw, 300px" />)}
      </div>
    </div>
  );
}
