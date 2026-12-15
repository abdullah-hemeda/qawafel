import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';
import { Done } from './Done';

export const metadata: Metadata = { title: 'تم الطلب', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <div className="container" style={{ paddingBlockEnd: 96 }}><Done locale={locale} /></div>;
}
