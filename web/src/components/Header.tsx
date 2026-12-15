'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { num, t, type Locale } from '@/lib/i18n';
import { Logo } from './ui';

export function Header({ locale }: { locale: Locale }) {
  const d = t(locale);
  const path = usePathname();
  const { count, setOpen } = useCart();
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const last = useRef(0);

  // Hide on scroll down, show on scroll up — keeps the page calm while reading.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 240 && y > last.current);
      last.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setMenu(false), [path]);

  const other = locale === 'ar' ? 'en' : 'ar';
  const swap = path.replace(/^\/(ar|en)/, `/${other}`);
  const links = [
    [`/${locale}/shop?c=dates`, d.nav.dates],
    [`/${locale}/shop?c=honey`, d.nav.honey],
    [`/${locale}/shop?c=oil`, d.nav.oil],
    [`/${locale}/box`, d.nav.gifts],
    [`/${locale}#siwa`, d.nav.siwa],
    [`/${locale}/blog`, d.nav.blog],
  ] as const;

  return (
    <header className={`header ${hidden && !menu ? 'is-hidden' : ''}`}>
      <div className="container">
        <nav className="nav" aria-label={locale === 'ar' ? 'الرئيسية' : 'Main'}>
          <Link href={`/${locale}`} className="nav__logo" aria-label="Qawafel">
            <Logo />
          </Link>
          <div className="nav__links">
            {links.map(([href, label]) => (
              <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </div>
          <div className="nav__actions">
            <Link href={swap} className="btn btn--secondary" hrefLang={other} lang={other}>
              {d.other}
            </Link>
            <button className="btn btn--primary" onClick={() => setOpen(true)} aria-label={`${d.cart} (${count})`}>
              {d.cart}{count > 0 && <span className="cart-count">{num(count, locale)}</span>}
            </button>
            <button className="btn btn--ghost nav__menu" onClick={() => setMenu(true)} aria-expanded={menu} aria-label={d.menu}>
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
        </nav>
      </div>
      {menu && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label={d.menu}>
          <div className="row" style={{ justifyContent: 'space-between', marginBlockEnd: 24 }}>
            <Logo height={44} />
            <button className="btn btn--secondary" onClick={() => setMenu(false)}>{d.close}</button>
          </div>
          {links.map(([href, label]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
          <Link href={swap} className="btn btn--secondary" style={{ marginBlockStart: 'auto' }} lang={other}>{d.other}</Link>
        </div>
      )}
    </header>
  );
}
