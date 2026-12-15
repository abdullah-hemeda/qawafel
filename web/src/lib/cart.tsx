'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { boxPrice, bySlug, type BoxSize } from './catalog';

export type Line = { key: string; slug: string; size: string; qty: number; box?: BoxLine };
export type BoxLine = { size: BoxSize; items: Record<string, number>; note?: string; wrap?: boolean };

type State = { lines: Line[] };
type Action =
  | { type: 'add'; slug: string; size: string; qty?: number }
  | { type: 'addBox'; box: BoxLine }
  | { type: 'qty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' }
  | { type: 'hydrate'; state: State };

const KEY = 'qawafel.cart.v1';

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'hydrate':
      return a.state;
    case 'add': {
      const key = `${a.slug}:${a.size}`;
      const found = s.lines.find((l) => l.key === key);
      if (found) return { lines: s.lines.map((l) => (l.key === key ? { ...l, qty: l.qty + (a.qty ?? 1) } : l)) };
      return { lines: [...s.lines, { key, slug: a.slug, size: a.size, qty: a.qty ?? 1 }] };
    }
    case 'addBox':
      return { lines: [...s.lines, { key: `box:${Date.now()}`, slug: 'box', size: String(a.box.size), qty: 1, box: a.box }] };
    case 'qty':
      return { lines: s.lines.flatMap((l) => (l.key === a.key ? (a.qty <= 0 ? [] : [{ ...l, qty: Math.min(a.qty, 20) }]) : [l])) };
    case 'remove':
      return { lines: s.lines.filter((l) => l.key !== a.key) };
    case 'clear':
      return { lines: [] };
  }
}

type Ctx = {
  lines: Line[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string, size: string, qty?: number) => void;
  addBox: (box: BoxLine) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

/** Unit price of a cart line (a box is priced from its contents). */
export const linePrice = (l: Line) => (l.box ? boxPrice(l.box.size, l.box.items).total : bySlug(l.slug)?.price[l.size] ?? 0);

const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { lines: [] });
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) dispatch({ type: 'hydrate', state: JSON.parse(saved) });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const add = useCallback((slug: string, size: string, qty?: number) => {
    dispatch({ type: 'add', slug, size, qty });
    window.dispatchEvent(new CustomEvent('qawafel:added', { detail: { slug, size, qty: qty ?? 1 } }));
  }, []);
  const addBox = useCallback((box: BoxLine) => {
    dispatch({ type: 'addBox', box });
    setOpen(true);
  }, []);

  const value = useMemo<Ctx>(() => {
    const subtotal = state.lines.reduce((s, l) => s + linePrice(l) * l.qty, 0);
    return {
      lines: state.lines,
      count: state.lines.reduce((n, l) => n + l.qty, 0),
      subtotal,
      open,
      setOpen,
      add,
      addBox,
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
    };
  }, [state, open, add, addBox]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export const useCart = () => {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
};
