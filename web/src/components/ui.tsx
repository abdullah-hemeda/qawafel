import { Fragment, type CSSProperties, type ReactNode } from 'react';

/* Photo: products and the guide are isolated cut-outs (transparent); photos sit contained on the photo background. */
const DIMS: Record<string, [number, number]> = {
  dates: [1372, 1372], honey: [1372, 1372], oil: [1372, 1372],
  'guide-basket': [1024, 1536], 'guide-point': [988, 1497], 'guide-pour-oil': [1024, 1536], 'guide-tea': [1230, 1017], 'guide-full': [874, 1520],
  'guide-camel': [684, 953], 'guide-three': [305, 795], 'guide-side': [342, 827], 'guide-back': [384, 864],
  'guide-q-wave': [660, 1485], 'guide-q-think': [481, 1503], 'guide-q-taste': [598, 1491], 'guide-q-count': [516, 1494], 'guide-q-heart': [640, 1483],
  'guide-q-shh': [625, 1495], 'guide-q-dates': [534, 1497], 'guide-q-honey': [715, 1504], 'guide-q-oil': [647, 1480], 'guide-q-taste-honey': [640, 1490], 'guide-q-taste-oil': [510, 1494],
  'cut-dates': [938, 852], 'cut-honey': [840, 677], 'cut-oil': [892, 952],
};
/** Scenes that sit on the floor are anchored to the bottom edge, so the rug never floats. */
const POS: Record<string, string> = {};
export function Photo({ name, alt, sizes = '(max-width: 860px) 50vw, 33vw', priority, className = '', style, cover }: {
  name: string; alt: string; sizes?: string; priority?: boolean; className?: string; style?: CSSProperties; cover?: boolean;
}) {
  const [w, h] = DIMS[name] ?? [1200, 1200];
  return (
    <div className={`photo ${name.startsWith('cut-') || name.startsWith('guide-') ? 'photo--cut' : ''} ${className}`} style={style}>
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
        style={cover || POS[name] || name.startsWith('guide-') ? { objectFit: cover ? 'cover' : undefined, objectPosition: POS[name] ?? (name.startsWith('guide-') ? '50% 100%' : undefined) } : undefined}
      />
    </div>
  );
}

export function Logo({ height = 52 }: { height?: number }) {
  return <img src="/brand/logo.svg" alt="قوافل Qawafel" width={Math.round((904 / 866) * height)} height={height} />;
}

/* Brand motifs — vector, also used as "stitch" line art. */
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

/** Sawtooth band (المنشار): one repeating tile, so every seal sits exactly over the same triangle. */
export function Band({ seals = true }: { seals?: boolean }) {
  return (
    <div className="band" aria-hidden>
      <svg width="100%" height="64">
        <defs>
          <pattern id="band-tile" width="96" height="64" patternUnits="userSpaceOnUse">
            <rect width="96" height="64" fill="var(--ink)" />
            <path d="M0 58 24 26 48 58Z" fill="var(--rust)" />
            <path d="M48 58 72 26 96 58Z" fill="var(--amber)" />
            {seals && <rect x="17" y="6" width="14" height="14" rx="4" fill="var(--amber)" />}
            <rect y="58" width="96" height="6" fill="var(--sand)" />
          </pattern>
        </defs>
        <rect width="100%" height="64" fill="url(#band-tile)" />
      </svg>
    </div>
  );
}

/** Splits a heading into words that rise into place when it enters the viewport. */
export function Split({ text, as: Tag = 'h2', className = '' }: { text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string }) {
  const words = text.split(' ');
  return (
    <Tag className={`split ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden style={{ ['--i' as string]: i }}><span>{w}</span></span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  );
}

export function SecHead({ kicker, title, sub, children }: { kicker?: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="sec-head">
      {kicker && <p className="kicker reveal">{kicker}</p>}
      <Split text={title} className="h1" />
      {sub && <p className="body-l reveal">{sub}</p>}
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

/** Line icons for the "why" cards (replaces emoji). */
export function WhyIcon({ name }: { name: string }) {
  const d: Record<string, ReactNode> = {
    hand: <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1V4.5a1.5 1.5 0 0 1 3 0V10m0-.5V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L4 14.5a1.6 1.6 0 0 1 2.6-1.8L9 15V8.5a1.5 1.5 0 0 0-3 0" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    box: <><path d="M3 8l9-5 9 5v8l-9 5-9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></>,
    leaf: <><path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15" /><path d="M5 19 13 11" /></>,
  };
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--caramel)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d[name]}</svg>
  );
}
