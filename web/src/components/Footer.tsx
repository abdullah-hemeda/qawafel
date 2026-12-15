import Link from 'next/link';
import type { Locale } from '@/lib/i18n';
import { Band, Logo } from './ui';

export function Footer({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const L = (p: string) => `/${locale}${p}`;
  const cols: [string, [string, string][]][] = ar
    ? [
        ['المتجر', [['التمر', L('/shop?c=dates')], ['العسل', L('/shop?c=honey')], ['الزيت', L('/shop?c=oil')], ['اعمل صندوقك', L('/box')]]],
        ['قوافل', [['من إحنا', L('#siwa')], ['من سيوة', L('#siwa')], ['المدونة', L('/blog')]]],
        ['المساعدة', [['الشحن والتوصيل', L('/help#shipping')], ['الاسترجاع', L('/help#returns')], ['الأسئلة الشائعة', L('/help')]]],
      ]
    : [
        ['Shop', [['Dates', L('/shop?c=dates')], ['Honey', L('/shop?c=honey')], ['Olive oil', L('/shop?c=oil')], ['Build your box', L('/box')]]],
        ['Qawafel', [['About', L('#siwa')], ['From Siwa', L('#siwa')], ['Journal', L('/blog')]]],
        ['Help', [['Shipping', L('/help#shipping')], ['Returns', L('/help#returns')], ['FAQ', L('/help')]]],
      ];
  return (
    <footer className="footer">
      <Band />
      <div className="container footer__grid">
        <div className="stack" style={{ gap: 16 }}>
          <span className="footer__logo"><Logo height={72} /></span>
          <p style={{ margin: 0 }}>{ar ? 'خيرات الواحة، لحد باب بيتك.' : 'The oasis harvest, to your door.'}</p>
        </div>
        <div className="footer__cols">
          {cols.map(([h, links]) => (
            <div key={h}>
              <h3>{h}</h3>
              <ul>{links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="footer__wa">
          <strong style={{ color: 'var(--white)', fontSize: 22 }}>{ar ? 'اطلب على واتساب' : 'Order on WhatsApp'}</strong>
          <span>{ar ? 'لو محتار تختار إيه، ابعتلنا ونساعدك.' : 'Not sure what to pick? Message us.'}</span>
          {/* TODO(client): WhatsApp number pending */}
          <a className="btn btn--amber" href="#" aria-disabled="true">{ar ? 'كلّمنا على واتساب' : 'Chat on WhatsApp'}</a>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {ar ? '٢٠٢٦ قوافل' : '2026 Qawafel'}</span>
        <span>{ar ? 'الدفع عند الاستلام | إنستاباي' : 'Cash on delivery · InstaPay'}</span>
      </div>
    </footer>
  );
}
