'use client';

import gsap from 'gsap';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Band, Logo } from '../ui';
import { lenis, reduced } from './Motion';

declare global { interface Window { __qIntroDone?: boolean } }
const done = () => { window.__qIntroDone = true; window.dispatchEvent(new Event('qawafel:intro-done')); };

/**
 * One sand curtain for the whole site:
 * - first visit in a session: the logo appears, the pattern band draws, then the curtain lifts off the hero
 * - every internal navigation: the curtain rises over the page, the route changes underneath, then it lifts
 */
export function Curtain() {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const path = usePathname();
  const pending = useRef(false);

  // Intro
  useEffect(() => {
    const el = ref.current!;
    if (document.documentElement.classList.contains('no-intro') || reduced()) { done(); return; }
    try { sessionStorage.setItem('qawafel.intro', '1'); } catch {}
    lenis?.stop();
    const q = gsap.utils.selector(el);
    gsap.timeline({ onComplete: () => { el.classList.remove('is-intro'); gsap.set(el, { clearProps: 'all' }); lenis?.start(); } })
      .fromTo(q('.curtain__logo'), { scale: 0.7, opacity: 0, rotate: -6 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.9, ease: 'expo.out' })
      .fromTo(q('.curtain__bar > span'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.2)
      .to(q('.curtain__logo'), { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' }, 1.05)
      .fromTo(el, { yPercent: 0, y: 0 }, { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 1.15)
      .add(done, 1.45);
  }, []);

  // Intercept internal links (capture phase, before Next's Link handler)
  useEffect(() => {
    if (reduced()) return;
    const el = ref.current!;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download') || !a.getAttribute('href')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      if (pending.current) return;
      pending.current = true;
      const q = gsap.utils.selector(el);
      gsap.killTweensOf(el);
      el.classList.add('is-moving');
      gsap.timeline()
        .fromTo(el, { yPercent: 100, y: 0 }, { yPercent: 0, y: 0, duration: 0.55, ease: 'power3.inOut' })
        .fromTo(q('.curtain__logo'), { y: 30, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }, 0.25)
        .add(() => router.push(url.pathname + url.search + url.hash));
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  // New route rendered: lift the curtain
  useEffect(() => {
    if (!pending.current) return;
    const el = ref.current!;
    const q = gsap.utils.selector(el);
    requestAnimationFrame(() => {
      gsap.timeline({ onComplete: () => { pending.current = false; el.classList.remove('is-moving'); gsap.set(el, { clearProps: 'transform' }); } })
        .to(q('.curtain__logo'), { y: -30, opacity: 0, duration: 0.3, ease: 'power2.in' })
        .to(el, { yPercent: -100, duration: 0.75, ease: 'expo.inOut' }, 0.1);
    });
  }, [path]);

  return (
    <div ref={ref} className="curtain is-intro" aria-hidden>
      <div className="curtain__logo"><Logo height={120} /></div>
      <div className="curtain__bar"><span /></div>
      <div className="curtain__band"><Band /></div>
    </div>
  );
}
