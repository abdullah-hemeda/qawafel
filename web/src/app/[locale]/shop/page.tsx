import type { Metadata } from 'next';
import Link from 'next/link';
import { Split } from '@/components/ui';
import { categories, products, type CategoryId } from '@/lib/catalog';
import { num, type Locale } from '@/lib/i18n';
import { ShopView } from './ShopView';

export const metadata: Metadata = { title: 'التسوق' };

export default async function Shop({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ c?: string }> }) {
  const { locale } = await params;
  const { c } = await searchParams;
  const ar = locale === 'ar';
  const initial = (categories.find((x) => x.id === c)?.id as CategoryId | undefined) ?? 'all';

  return (
    <div className="container shop">
      <header className="shop-head">
        <nav className="caption" aria-label={ar ? 'المسار' : 'Breadcrumb'}>
          <Link href={`/${locale}`}>{ar ? 'الرئيسية' : 'Home'}</Link>  /  <span>{ar ? 'التسوق' : 'Shop'}</span>
        </nav>
        <Split as="h1" text={ar ? 'التسوق' : 'Shop'} className="display-xl" />
        <p className="body-l">
          {ar ? `${num(products.length, locale)} منتج من سيوة وسيناء والمدينة. محتار؟ ` : `${products.length} products from Siwa, Sinai and Madina. Can't decide? `}
          <Link href={`/${locale}/box`} className="link">{ar ? 'اعمل صندوق فيه من كل حاجة.' : 'Build a box with a bit of everything.'}</Link>
        </p>
      </header>
      <ShopView key={initial} locale={locale} initial={initial} />
    </div>
  );
}
