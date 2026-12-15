import type { Metadata } from 'next';
import Link from 'next/link';
import { Photo } from '@/components/ui';
import { posts } from '@/lib/blog';
import { num, type Locale } from '@/lib/i18n';

export const metadata: Metadata = { title: 'المدونة' };

export default async function Blog({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const ar = locale === 'ar';
  const [first, ...rest] = posts;
  const mins = (m: number) => (ar ? `${num(m, locale)} دقايق قراية` : `${m} min read`);
  return (
    <div className="container" style={{ paddingBlock: '8px 96px' }}>
      <header className="stack" style={{ gap: 10, marginBlockEnd: 32 }}>
        <p className="kicker">{ar ? 'من دفتر الدليل' : "From the guide's notebook"}</p>
        <h1 className="display-xl">{ar ? 'المدونة' : 'Journal'}</h1>
        <p className="body-l">{ar ? 'إزاي تختار، وإزاي تحفظ، ووصفات بسيطة. من غير فلسفة.' : 'How to choose, how to store, simple recipes.'}</p>
      </header>
      <Link href={`/${locale}/blog/${first.slug}`} className="featured reveal">
        <div className="stack" style={{ gap: 14, alignItems: 'flex-start' }}>
          <span className="badge badge--honey">{first.cat[locale]}</span>
          <h2 className="h1">{first.title[locale]}</h2>
          <p className="body-l">{first.excerpt[locale]}</p>
          <span className="caption">{mins(first.minutes)}</span>
          <span className="btn btn--primary">{ar ? 'اقرا المقال' : 'Read'}</span>
        </div>
        <div className="featured__pic"><Photo name={first.image} alt="" sizes="(max-width: 860px) 70vw, 520px" priority /></div>
      </Link>
      <div className="grid grid--3 grid--stack" style={{ marginBlockStart: 24 }}>
        {rest.map((p) => (
          <Link key={p.slug} href={`/${locale}/blog/${p.slug}`} className="post reveal" data-cursor={locale === 'ar' ? 'اقرا' : 'Read'}>
            <div className="post__pic"><Photo name={p.image} alt="" sizes="(max-width: 860px) 50vw, 300px" /></div>
            <div className="post__copy">
              <span className="badge">{p.cat[locale]}</span>
              <h3>{p.title[locale]}</h3>
              <span className="caption">{mins(p.minutes)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
