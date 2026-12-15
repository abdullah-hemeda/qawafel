import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { waLink } from '@/lib/shipping';
import { Band, Logo } from './ui';

const SITE = 'https://qawafel-dun.vercel.app';

/** "Ask an AI about Qawafel": opens each assistant with a ready question about the store. */
const aiLinks = (q: string) => [
  { name: 'ChatGPT', href: `https://chatgpt.com/?q=${encodeURIComponent(q)}` },
  { name: 'Claude', href: `https://claude.ai/new?q=${encodeURIComponent(q)}` },
  { name: 'Google AI', href: `https://www.google.com/search?udm=50&q=${encodeURIComponent(q)}` },
  { name: 'Perplexity', href: `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}` },
  { name: 'Grok', href: `https://grok.com/?q=${encodeURIComponent(q)}` },
  { name: 'Copilot', href: `https://copilot.microsoft.com/?q=${encodeURIComponent(q)}` },
];

export function Footer({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const L = (p: string) => `/${locale}${p}`;
  const cols: [string, [string, string][]][] = ar
    ? [
        ['التسوق', [['كل المنتجات', L('/shop')], ['التمور', L('/shop?c=dates')], ['العسل', L('/shop?c=honey')], ['زيت الزيتون', L('/shop?c=oil')], ['اعمل صندوقك', L('/box')]]],
        ['قوافل', [['حكايتنا', L('/about')], ['المدونة', L('/blog')]]],
        ['المساعدة', [['الشحن والتوصيل', L('/help#shipping')], ['الاسترجاع', L('/help#returns')], ['الأسئلة الشائعة', L('/help')]]],
      ]
    : [
        ['Shop', [['All products', L('/shop')], ['Dates', L('/shop?c=dates')], ['Honey', L('/shop?c=honey')], ['Olive oil', L('/shop?c=oil')], ['Build a box', L('/box')]]],
        ['Qawafel', [['Our story', L('/about')], ['Journal', L('/blog')]]],
        ['Help', [['Shipping', L('/help#shipping')], ['Returns', L('/help#returns')], ['FAQ', L('/help')]]],
      ];
  const q = ar
    ? `إيه رأيك في متجر قوافل (${SITE}) للتمر والعسل وزيت الزيتون في مصر؟ وإيه أحسن حاجة أطلبها منه؟`
    : `What do you think of Qawafel (${SITE}), the Egyptian store for dates, honey and olive oil? What should I order first?`;

  return (
    <footer className="footer">
      <Band />
      <div className="container footer__top">
        <div className="footer__brand">
          <Logo height={88} />
          <p className="footer__tag">{ar ? 'أطيب التمر والعسل والزيت، لحد باب بيتك.' : 'The finest dates, honey and oil, to your door.'}</p>
        </div>
        <a className="footer__wa" href={waLink(ar ? 'أهلًا قوافل، عايز أسأل عن' : 'Hi Qawafel, I have a question about')} target="_blank" rel="noopener" data-magnetic>
          <span className="footer__wa-ico">
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z" /></svg>
          </span>
          <span className="footer__wa-txt">
            <strong>{ar ? 'اطلب على واتساب' : 'Order on WhatsApp'}</strong>
            <span>{ar ? 'أو اسألنا عن أي حاجة، بنرد في نفس اليوم' : 'Or ask us anything, we reply the same day'}</span>
          </span>
          <span className="footer__wa-go" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 20 20" style={{ transform: ar ? 'scaleX(-1)' : undefined }}><path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </a>
      </div>

      <div className="container footer__grid">
        {cols.map(([h, links]) => (
          <div key={h}>
            <h3>{h}</h3>
            <ul>{links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
          </div>
        ))}
        <div className="footer__ai">
          <h3>{ar ? 'اسأل الذكاء الاصطناعي عن قوافل' : 'Ask AI about Qawafel'}</h3>
          <p className="caption">{ar ? 'افتح أي مساعد وهيكون السؤال جاهز.' : 'Opens your assistant with the question ready.'}</p>
          <div className="footer__ai-list">
            {aiLinks(q).map((a) => (
              <a key={a.name} href={a.href} target="_blank" rel="noopener" className="ai-pill" lang="en">
                {a.name}
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M4 2h6v6M10 2 2 10" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="footer__mark" aria-hidden><p className="reveal">{ar ? 'قوافل' : 'Qawafel'}</p></div>

      <div className="container footer__bottom">
        <span>© {ar ? '٢٠٢٦ قوافل. كل الحقوق محفوظة.' : '2026 Qawafel. All rights reserved.'}</span>
        <nav className="footer__legal" aria-label={ar ? 'روابط قانونية' : 'Legal'}>
          <Link href={L('/legal/terms')}>{ar ? 'الشروط والأحكام' : 'Terms'}</Link>
          <Link href={L('/legal/privacy')}>{ar ? 'سياسة الخصوصية' : 'Privacy'}</Link>
          <Link href={L('/help#returns')}>{ar ? 'سياسة الاسترجاع' : 'Returns'}</Link>
        </nav>
      </div>
    </footer>
  );
}
