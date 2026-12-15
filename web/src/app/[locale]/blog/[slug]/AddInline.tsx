'use client';
import { useCart } from '@/lib/cart';
export function AddInline({ slug, size, label }: { slug: string; size: string; label: string }) {
  const { add } = useCart();
  return <button className="btn btn--primary" onClick={() => add(slug, size)}>{label}</button>;
}
