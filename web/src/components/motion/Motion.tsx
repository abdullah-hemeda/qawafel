'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger);
if (typeof window !== 'undefined') ScrollTrigger.config({ ignoreMobileResize: true });

/** Shared Lenis instance (null when reduced motion is on). */
export let lenis: Lenis | null = null;
export const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * One place for site-wide motion:
 * - Lenis smooth scrolling driven by GSAP's ticker (so ScrollTrigger and Lenis share one clock)
 * - magnetic buttons ([data-magnetic])
 * - parallax layers ([data-speed])
 * Section-specific timelines live next to their sections.
 */
/** A copy of the product photo flies into the bag in the header. */
export function flyToCart(from: Element | null | undefined) {
  if (!from || reduced()) return;
  window.dispatchEvent(new Event('qawafel:show-header'));
  const to = document.querySelector('.nav__cart');
  if (!to) return;
  const fr = from.getBoundingClientRect();
  const tr = to.getBoundingClientRect();
  const s = Math.min(fr.width, fr.height, 180);
  const g = document.createElement('div');
  g.className = 'fly-ghost';
  const img = from.querySelector('img');
  if (img) g.appendChild(img.cloneNode(true));
  Object.assign(g.style, { left: `${fr.left + fr.width / 2 - s / 2}px`, top: `${fr.top + fr.height / 2 - s / 2}px`, width: `${s}px`, height: `${s}px` });
  document.body.appendChild(g);
  const dx = tr.left + tr.width / 2 - (fr.left + fr.width / 2);
  const dy = tr.top + tr.height / 2 - (fr.top + fr.height / 2);
  gsap.timeline({ onComplete: () => g.remove() })
    .to(g, { scale: 1.08, duration: 0.18, ease: 'power2.out' })
    .to(g, { x: dx, duration: 0.75, ease: 'power3.inOut' }, 0.15)
    .to(g, { y: dy, duration: 0.75, ease: 'back.in(1.6)' }, 0.15)
    .to(g, { scale: 24 / s, borderRadius: '50%', duration: 0.75, ease: 'power3.in' }, 0.15)
    .to(g, { opacity: 0, duration: 0.15 }, 0.8);
}

export function Motion() {
  const path = usePathname();

  useEffect(() => {
    if (reduced()) return;
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true, anchors: false });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add('lenis');
    return () => {
      gsap.ticker.remove(raf);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // Per page: reset scroll, wire parallax + magnetic elements.
  useEffect(() => {
    if (!location.hash) lenis?.scrollTo(0, { immediate: true });
    else {
      const el = document.querySelector(location.hash);
      if (el) setTimeout(() => lenis?.scrollTo(el as HTMLElement, { offset: -100 }), 60);
    }
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
        const s = parseFloat(el.dataset.speed || '0');
        gsap.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });

    const off: (() => void)[] = [];
    if (finePointer()) {
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
        const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.3);
          y((e.clientY - r.top - r.height / 2) * 0.4);
        };
        const leave = () => { x(0); y(0); };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        off.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
      });
    }
    // Layout can shift once fonts/images settle.
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => { clearTimeout(t); off.forEach((f) => f()); ctx.revert(); };
  }, [path]);

  // Stop Lenis while a dialog (cart, menu) locks the page.
  useEffect(() => {
    const mo = new MutationObserver(() => {
      if (document.body.style.overflow === 'hidden') lenis?.stop();
      else lenis?.start();
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    return () => mo.disconnect();
  }, []);

  return null;
}
