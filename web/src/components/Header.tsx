'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { CATEGORY_META, categories } from '@/lib/catalog';
import { num, t, type Locale } from '@/lib/i18n';
import { Logo, Photo } from './ui';

export function Header({ locale }: { locale: Locale }) {
  const d = t(locale);
  const ar = locale === 'ar';
  const path = usePathname();
  const { count, setOpen } = useCart();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const [bump, setBump] = useState(false);
  const last = useRef(0);
  const prevCount = useRef(count);

  // Hide on scroll down, show on scroll up. Direction is decided over a small travel distance,
  // so the smooth-scroll tail (tiny deltas) never flips the header back and forth.
  useEffect(() => {
    let anchor = window.scrollY;
    let down = false;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 160) { setHidden(false); anchor = y; down = false; last.current = y; return; }
      const d = y - last.current;
      if (d > 0 && !down) { down = true; anchor = last.current; }
      else if (d < 0 && down) { down = false; anchor = last.current; }
      if (down && y - anchor > 24) setHidden(true);
      if (!down && anchor - y > 24) setHidden(false);
      last.current = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const show = () => { setHidden(false); down = false; anchor = window.scrollY; };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('qawafel:show-header', show);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('qawafel:show-header', show); };
  }, []);
  useEffect(() => { setMenu(false); setMega(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
  }, [menu]);
  // Little bounce on the cart when something is added.
  useEffect(() => {
    const up = count > prevCount.current;
    prevCount.current = count;
    if (!up) return;
    const t0 = setTimeout(() => setBump(true), 800);
    const id = setTimeout(() => setBump(false), 1500);
    return () => { clearTimeout(t0); clearTimeout(id); };
  }, [count]);

  const other = locale === 'ar' ? 'en' : 'ar';
  const swap = path.replace(/^\/(ar|en)/, `/${other}`);
  const L = (p: string) => `/${locale}${p}`;
  const links = [
    [L('/box'), d.nav.box],
    [L('/about'), d.nav.story],
    [L('/blog'), d.nav.blog],
  ] as const;
  const isShop = path.startsWith(L('/shop'));

  return (
    <header className={`header ${hidden && !menu && !mega ? 'is-hidden' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container">
        <nav className="nav" aria-label={ar ? 'الرئيسية' : 'Main'} onMouseLeave={() => setMega(false)}>
          <Link href={L('')} className="nav__logo" aria-label={ar ? 'قوافل، الصفحة الرئيسية' : 'Qawafel home'}>
            <Logo />
          </Link>
          <div className="nav__links">
            <div className="nav__shop" onMouseEnter={() => setMega(true)}>
              <Link href={L('/shop')} aria-current={isShop ? 'page' : undefined} aria-expanded={mega} onFocus={() => setMega(true)}>
                {d.nav.shop}
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
              </Link>
            </div>
            {links.map(([href, label]) => (
              <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} onMouseEnter={() => setMega(false)}>{label}</Link>
            ))}
          </div>
          <div className="nav__actions">
            <Link href={swap} className="btn btn--ghost nav__lang" hrefLang={other} lang={other}>{d.other}</Link>
            <button className={`btn btn--primary nav__cart ${bump ? 'is-bump' : ''}`} onClick={() => setOpen(true)} aria-label={`${d.cart} (${num(count, locale)})`}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Zm4 0V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" /></svg>
              <span className="nav__cart-label">{d.cart}</span>
              {count > 0 && <span className="cart-count">{num(count, locale)}</span>}
            </button>
            <button className="btn btn--ghost nav__menu" onClick={() => setMenu(true)} aria-expanded={menu} aria-label={d.menu}>
              <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden><path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>

          <div className={`mega ${mega ? 'is-open' : ''}`} onMouseEnter={() => setMega(true)}>
            {categories.map((c) => (
              <Link key={c.id} href={L(`/shop?c=${c.id}`)} className="mega__item" style={{ ['--tint' as string]: CATEGORY_META[c.id].tint }} tabIndex={mega ? 0 : -1}>
                <Photo name={c.id} alt="" sizes="200px" />
                <span><strong>{c.name[locale]}</strong><span className="caption">{CATEGORY_META[c.id].count[locale]}  |  {CATEGORY_META[c.id].line[locale]}</span></span>
              </Link>
            ))}
            <Link href={L('/box')} className="mega__item mega__item--box" tabIndex={mega ? 0 : -1}>
              <Photo name="guide-tea" alt="" sizes="200px" />
              <span><strong>{d.nav.box}</strong><span className="caption">{ar ? '٤ أو ٦ أو ٩ علب' : '4, 6 or 9 jars'}</span></span>
            </Link>
          </div>
        </nav>
      </div>

      <div className={`mobile-menu ${menu ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-label={d.menu} aria-hidden={!menu} inert={!menu}>
        <div className="row" style={{ justifyContent: 'space-between', marginBlockEnd: 16 }}>
          <Logo height={44} />
          <button className="btn btn--secondary" onClick={() => setMenu(false)}>{d.close}</button>
        </div>
        <Link href={L('/shop')} className="mobile-menu__big" style={{ ['--i' as string]: 0 }}>{d.nav.shop}</Link>
        <div className="mobile-menu__cats">
          {categories.map((c, i) => (
            <Link key={c.id} href={L(`/shop?c=${c.id}`)} style={{ ['--tint' as string]: CATEGORY_META[c.id].tint, ['--i' as string]: i + 1 }}>
              <Photo name={c.id} alt="" sizes="120px" />
              <span>{c.name[locale]}</span>
            </Link>
          ))}
        </div>
        {links.map(([href, label], i) => (
          <Link key={href} href={href} className="mobile-menu__big" style={{ ['--i' as string]: i + 4 }}>{label}</Link>
        ))}
        <Link href={swap} className="btn btn--secondary" style={{ marginBlockStart: 'auto' }} lang={other}>{d.other}</Link>
      </div>
    </header>
  );
}
