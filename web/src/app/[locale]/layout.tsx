import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import '@fontsource/baloo-bhaijaan-2/arabic-800.css';
import '@fontsource/baloo-bhaijaan-2/latin-800.css';
import '@fontsource/readex-pro/arabic-400.css';
import '@fontsource/readex-pro/arabic-500.css';
import '@fontsource/readex-pro/arabic-600.css';
import '@fontsource/readex-pro/latin-400.css';
import '@fontsource/readex-pro/latin-500.css';
import '@fontsource/readex-pro/latin-600.css';
import '@/styles/globals.css';
import { CartDrawer } from '@/components/CartDrawer';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { RevealObserver } from '@/components/RevealObserver';
import { Motion } from '@/components/motion/Motion';
import { CartProvider } from '@/lib/cart';
import { dir, isLocale, locales } from '@/lib/i18n';

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ar = locale === 'ar';
  return {
    title: { default: ar ? 'قوافل | تمر وعسل وزيت زيتون من سيوة' : 'Qawafel | Dates, honey & olive oil from Siwa', template: ar ? '%s | قوافل' : '%s | Qawafel' },
    description: ar
      ? 'تمر سيوي وسعودي، عسل طبيعي، وزيت زيتون من سيناء وسيوة. بنختاره بنفسنا ونوصّله لحد باب بيتك.'
      : 'Siwi and Saudi dates, natural honey and olive oil from Sinai and Siwa, hand-picked and delivered across Egypt.',
    alternates: { languages: { ar: '/ar', en: '/en' } },
    icons: { icon: '/brand/logo.svg' },
  };
}

export const viewport: Viewport = { themeColor: '#FBF6EE' };

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={dir(locale)}>
      <body>
        <CartProvider>
          <a href="#main" className="sr-only">{locale === 'ar' ? 'روح للمحتوى' : 'Skip to content'}</a>
          <Header locale={locale} />
          <main id="main">{children}</main>
          <Footer locale={locale} />
          <CartDrawer locale={locale} />
          <RevealObserver />
          <Motion />
        </CartProvider>
      </body>
    </html>
  );
}
