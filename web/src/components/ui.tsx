import type { CSSProperties, ReactNode } from 'react';

/* Photo — image rule: always contained on the photo background, nothing on top of it. */
const DIMS: Record<string, [number, number]> = {
  dates: [1372, 1372], honey: [1372, 1372], oil: [1372, 1372], house: [1331, 1996],
  'guide-basket': [1536, 1843], 'guide-point': [1536, 1843], 'guide-pour-oil': [1536, 1843], 'guide-tea': [1843, 1331], hero: [1536, 1024],
};
export function Photo({ name, alt, sizes = '(max-width: 860px) 50vw, 33vw', priority, className = '', style, cover }: {
  name: string; alt: string; sizes?: string; priority?: boolean; className?: string; style?: CSSProperties; cover?: boolean;
}) {
  const [w, h] = DIMS[name] ?? [1200, 1200];
  return (
    <div className={`photo ${className}`} style={style}>
      <img
        src={`/img/${name}-960.webp`}
        srcSet={`/img/${name}-480.webp 480w, /img/${name}-960.webp 960w, /img/${name}-1600.webp 1600w`}
        sizes={sizes}
        width={w}
        height={h}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        style={cover ? { objectFit: 'cover' } : undefined}
      />
    </div>
  );
}

export function Logo({ height = 52 }: { height?: number }) {
  return <img src="/brand/logo.svg" alt="قوافل Qawafel" width={Math.round((904 / 866) * height)} height={height} />;
}

/* Siwa motifs — vector, also used as "stitch" line art. */
const dia = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} L${cx + r} ${cy} L${cx} ${cy + r} L${cx - r} ${cy} Z`;

export function MotifKhatem({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" className={className} aria-hidden>
      <rect x="4" y="4" width="192" height="192" rx="30" fill="var(--rust)" />
      <rect x="18" y="18" width="164" height="164" rx="20" fill="var(--ink)" />
      {[[28, 28], [104, 28], [28, 104], [104, 104]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="68" height="68" rx="12" fill={i % 3 === 0 ? 'var(--amber)' : 'var(--sand)'} />
          <path d={dia(x + 34, y + 34, 22)} fill="var(--rust)" />
          <circle cx={x + 34} cy={y + 34} r="6" fill="var(--ink)" />
        </g>
      ))}
    </svg>
  );
}

export function MotifDiamond({ size = 20, color = 'var(--caramel)' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      <rect x="1" y="1" width="18" height="18" rx="5" fill="var(--sand)" />
      <path d={dia(10, 10, 6)} fill={color} />
      <circle cx="10" cy="10" r="2" fill="var(--ink)" />
    </svg>
  );
}

/** Line-art khatem that "stitches" itself when it scrolls into view. */
export function StitchKhatem({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" className="stitch" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="6" width="188" height="188" rx="28" stroke="var(--rust)" strokeWidth="6" style={{ ['--len' as string]: 760 }} />
      {[[28, 28], [104, 28], [28, 104], [104, 104]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="68" height="68" rx="12" stroke="var(--ink)" strokeWidth="5" style={{ ['--len' as string]: 280 }} />
          <path d={dia(x + 34, y + 34, 22)} stroke="var(--rust)" strokeWidth="5" style={{ ['--len' as string]: 130 }} />
        </g>
      ))}
    </svg>
  );
}

/** Sawtooth band (المنشار) with khatem seals. */
export function Band({ seals = true }: { seals?: boolean }) {
  const W = 1440, n = 30, s = W / n;
  return (
    <div className="band" aria-hidden>
      <svg viewBox={`0 0 ${W} 72`} preserveAspectRatio="none">
        <rect width={W} height="72" fill="var(--ink)" />
        {Array.from({ length: n + 1 }, (_, i) => (
          <path key={i} d={`M${i * s} 60 L${i * s + s / 2} 26 L${(i + 1) * s} 60 Z`} fill={i % 2 ? 'var(--amber)' : 'var(--rust)'} />
        ))}
        <rect y="60" width={W} height="6" fill="var(--sand)" />
        {seals && Array.from({ length: 9 }, (_, i) => <rect key={i} x={70 + i * 160} y="6" width="14" height="14" rx="4" fill="var(--amber)" />)}
      </svg>
    </div>
  );
}

export function SecHead({ kicker, title, sub, children }: { kicker?: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="sec-head reveal">
      {kicker && <p className="kicker">{kicker}</p>}
      <h2 className="h1">{title}</h2>
      {sub && <p className="body-l">{sub}</p>}
      {children}
    </div>
  );
}

export function SpecBar({ items }: { items: { label: string; value: string; color: string }[] }) {
  return (
    <dl className="spec">
      {items.map((it) => (
        <div key={it.label}>
          <dt><MotifDiamond size={18} color={it.color} />{it.label}</dt>
          <dd>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
