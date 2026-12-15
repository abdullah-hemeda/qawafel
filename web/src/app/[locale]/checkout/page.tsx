import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';
import { Checkout } from './Checkout';

export const metadata: Metadata = { title: 'إتمام الطلب', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <div className="container" style={{ paddingBlock: '8px 96px' }}><Checkout locale={locale} /></div>;
}
