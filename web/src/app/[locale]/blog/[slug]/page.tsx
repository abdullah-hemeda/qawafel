import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Photo } from '@/components/ui';
import { postBySlug, posts } from '@/lib/blog';
import { bySlug } from '@/lib/catalog';
import { locales, money, num, type Locale } from '@/lib/i18n';
import { AddInline } from './AddInline';

export const generateStaticParams = () => locales.flatMap((locale) => posts.map((p) => ({ locale, slug: p.slug })));

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = postBySlug(slug);
  return { title: p?.title[locale], description: p?.excerpt[locale] };
}

const RELATED: Record<string, string> = { 'cut-honey': 'honey-sidr', 'cut-dates': 'dates-ajwa', 'cut-oil': 'oil-extra-virgin', 'guide-q-dates': 'dates-medjool', 'guide-tea': 'dates-siwi', 'guide-q-taste': 'dates-siwi' };

export default async function Article({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const post = postBySlug(slug);
  if (!post) notFound();
  const ar = locale === 'ar';
  const prod = bySlug(RELATED[post.image] ?? 'dates-siwi')!;
  return (
    <article className="container article" style={{ paddingBlock: '8px 96px' }}>
      <header className="stack" style={{ gap: 14 }}>
        <nav className="caption"><Link href={`/${locale}/blog`}>{ar ? 'المدونة' : 'Journal'}</Link> / {post.cat[locale]}</nav>
        <h1 className="display-l">{post.title[locale]}</h1>
        <p className="caption">{ar ? `الدليل  |  ${num(post.minutes, locale)} دقايق قراية` : `The guide  |  ${post.minutes} min read`}</p>
      </header>
      <div className="article__pic"><Photo name={post.image} alt="" className="article__img" priority sizes="(max-width: 1100px) 60vw, 640px" /></div>
      <div className="article__body">
        <nav className="article__toc" aria-label={ar ? 'في المقال ده' : 'In this article'}>
          <strong className="caption">{ar ? 'في المقال ده' : 'In this article'}</strong>
          <ol>{post.toc[locale].map((h, i) => <li key={h}><a href={`#s${i}`}>{h}</a></li>)}</ol>
        </nav>
        <div className="prose">
          {post.toc[locale].map((h, i) => (
            <section key={h} id={`s${i}`}>
              <h2 className="h2">{h}</h2>
              <p>{post.body[locale][i]}</p>
              {i === 0 && (
                <aside className="tip">
                  <Photo name="guide-basket" alt="" className="tip__img" sizes="64px" />
                  <div><strong style={{ color: 'var(--rust)' }}>{ar ? 'نصيحة الدليل' : "Guide's tip"}</strong><p style={{ margin: 0 }}>{post.tip[locale]}</p></div>
                </aside>
              )}
              {i === 1 && (
                <div className="inline-product">
                  <Photo name={prod.image} alt="" sizes="88px" />
                  <div className="stack" style={{ flex: 1 }}><strong>{prod.name[locale]}</strong><span className="caption">{prod.taste[locale]}  |  {money(prod.price[prod.sizes[1]?.id ?? prod.sizes[0].id], locale)}</span></div>
                  <AddInline slug={prod.slug} size={prod.sizes[Math.min(1, prod.sizes.length - 1)].id} label={ar ? 'أضف للسلة' : 'Add to cart'} />
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
