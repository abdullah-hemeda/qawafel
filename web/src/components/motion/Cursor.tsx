'use client';

import gsap from 'gsap';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { finePointer, reduced } from './Motion';

/** A small label bubble that follows the pointer over [data-cursor] areas (desktop only). */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || reduced()) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
    let cur: Element | null = null;
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY);
      const t = (e.target as Element | null)?.closest?.('[data-cursor]') ?? null;
      if (t !== cur) {
        cur = t;
        if (t) { el.querySelector('span')!.textContent = t.getAttribute('data-cursor'); el.classList.add('is-on'); }
        else el.classList.remove('is-on');
      }
    };
    const hide = () => { cur = null; el.classList.remove('is-on'); };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', () => { if (cur) hide(); }, { passive: true });
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', hide); };
  }, []);
  useEffect(() => { ref.current?.classList.remove('is-on'); }, [path]);
  return <div ref={ref} className="cursor" aria-hidden><span /></div>;
}
