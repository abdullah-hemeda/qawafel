'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** One observer for the whole page: adds .is-in to .reveal / .stitch when they enter the viewport (once). */
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-in), .stitch:not(.is-in), .split:not(.is-in)'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    // stagger siblings inside grids
    els.forEach((e) => {
      const i = Array.from(e.parentElement?.children ?? []).indexOf(e);
      if (i > 0 && !e.style.getPropertyValue('--d')) e.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
      io.observe(e);
    });
    return () => io.disconnect();
  }, [path]);
  return null;
}
