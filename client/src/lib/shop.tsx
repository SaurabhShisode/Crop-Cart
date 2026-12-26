import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { api, messageOf } from './api';
import { bookFor, isSoldOut } from './cropBook';
import { priceOrder } from './money';
import { useSession } from './session';
import { load, save } from './storage';
import type { Crop } from './types';

export const MAX_UNITS = 99;

/** What is kept between visits. Prices are never kept: they are always read from today's list. */
type SavedLine = { _id: string; quantityInCart: number; name: string };
export type CartLine = { crop: Crop; units: number };

type ShopContext = {
  crops: Crop[];
  /** "loading" is the first load; a list saved from the last visit is shown meanwhile. */
  state: 'loading' | 'ready' | 'failed';
  problem: string;
  reload: () => Promise<void>;

  lines: CartLine[];
  /** Names of things in the cart that are no longer sold. */
  gone: string[];
  clearGone: () => void;
  units: number;
  bill: ReturnType<typeof priceOrder>;
  unitsOf: (id: string) => number;
  setUnits: (crop: Crop, units: number) => void;
  add: (crop: Crop, units?: number) => void;
  /** Adds by what it is ("tomato"), waiting for the price list if it has not arrived yet. */
  addByName: (name: string) => void;
  clear: () => void;

  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const Context = createContext<ShopContext | null>(null);
const LIST_KEY = 'cropcartCrops';
const cartKey = (userId?: string) => (userId ? `cart_${userId}` : 'cart_guest');

const readCart = (key: string): SavedLine[] => {
  const saved = load<SavedLine[]>(key, []);
  return Array.isArray(saved) ? saved.filter((line) => line?._id && line.quantityInCart > 0) : [];
};

const mostOf = (crop: Crop) => Math.min(MAX_UNITS, crop.stock ?? MAX_UNITS);

export function ShopProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const [crops, setCrops] = useState<Crop[]>(() => load<Crop[]>(LIST_KEY, []));
  const [state, setState] = useState<ShopContext['state']>('loading');
  const [problem, setProblem] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const waiting = useRef<string[]>([]);

  const reload = useCallback(async () => {
    try {
      const list = await api<Crop[]>('/crops');
      setCrops(list);
      save(LIST_KEY, list);
      setState('ready');
    } catch (error) {
      setProblem(messageOf(error));
      setState((current) => (current === 'ready' ? current : 'failed'));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  const key = cartKey(user?.id);
  const [cart, setCart] = useState<{ key: string; lines: SavedLine[] }>(() => ({ key, lines: readCart(key) }));
  if (cart.key !== key) {
    // Logging in: what was picked as a guest joins the saved cart.
    const lines = readCart(key);
    if (user && cart.key === cartKey()) {
      for (const line of cart.lines) {
        const same = lines.find((other) => other._id === line._id);
        if (same) same.quantityInCart = Math.min(MAX_UNITS, Math.max(same.quantityInCart, line.quantityInCart));
        else lines.push(line);
      }
    }
    setCart({ key, lines });
  }
  useEffect(() => {
    save(cart.key, cart.lines.length ? cart.lines : null);
    if (cart.key !== cartKey()) save(cartKey(), null);
  }, [cart]);

  const setUnits = useCallback((crop: Crop, units: number) => {
    const next = Math.max(0, Math.min(units, mostOf(crop)));
    setCart((current) => {
      const lines = current.lines.filter((line) => line._id !== crop._id || next > 0);
      const index = lines.findIndex((line) => line._id === crop._id);
      const line = { _id: crop._id, quantityInCart: next, name: crop.name };
      if (index >= 0) lines[index] = line;
      else if (next > 0) lines.push(line);
      return { ...current, lines };
    });
  }, []);

  const byId = useMemo(() => new Map(crops.map((crop) => [crop._id, crop])), [crops]);
  const lines = useMemo(
    () =>
      cart.lines.flatMap((line) => {
        const crop = byId.get(line._id);
        return crop ? [{ crop, units: line.quantityInCart }] : [];
      }),
    [cart.lines, byId]
  );
  const gone = useMemo(
    () => (state === 'ready' ? cart.lines.filter((line) => !byId.has(line._id)).map((line) => line.name) : []),
    [cart.lines, byId, state]
  );
  const unitsOf = useCallback((id: string) => cart.lines.find((line) => line._id === id)?.quantityInCart ?? 0, [cart.lines]);

  const add = useCallback(
    (crop: Crop, units = 1) => {
      const have = unitsOf(crop._id);
      if (isSoldOut(crop)) {
        toast.error(`${crop.name} is sold out`);
      } else if (have + units > mostOf(crop)) {
        toast(crop.stock != null ? `Only ${crop.stock} of ${crop.name} left` : `${MAX_UNITS} is the most you can order`, { icon: '✋' });
        setUnits(crop, mostOf(crop));
      } else {
        setUnits(crop, have + units);
      }
    },
    [setUnits, unitsOf]
  );

  const findByName = useCallback(
    (name: string) => {
      const entry = bookFor(name);
      return crops
        .filter((crop) => entry && bookFor(crop.name) === entry && !isSoldOut(crop))
        .sort((a, b) => a.price - b.price)[0];
    },
    [crops]
  );
  const addByName = useCallback(
    (name: string) => {
      const crop = findByName(name);
      if (crop) {
        add(crop);
        toast.success(`${crop.name} is in your cart`, { id: 'picked' });
      } else if (state === 'loading') {
        waiting.current.push(name);
        toast(`Fetching today's prices. Your ${name} will be in the cart in a moment.`, { id: 'picked', icon: '🛒' });
      } else {
        toast(`Nobody is selling ${name} today`, { id: 'picked', icon: '🛒' });
      }
    },
    [add, findByName, state]
  );
  useEffect(() => {
    if (state === 'loading' || waiting.current.length === 0) return;
    const names = waiting.current;
    waiting.current = [];
    const counts = new Map<string, number>();
    for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
    for (const [name, count] of counts) {
      const crop = findByName(name);
      if (crop) add(crop, count);
    }
  }, [state, findByName, add]);

  const value = useMemo<ShopContext>(
    () => ({
      crops,
      state,
      problem,
      reload,
      lines,
      gone,
      clearGone: () => setCart((current) => ({ ...current, lines: current.lines.filter((line) => byId.has(line._id)) })),
      units: lines.reduce((sum, line) => sum + line.units, 0),
      bill: priceOrder(lines.map((line) => ({ price: line.crop.price, units: line.units }))),
      unitsOf,
      setUnits,
      add,
      addByName,
      clear: () => setCart((current) => ({ ...current, lines: [] })),
      cartOpen,
      setCartOpen,
    }),
    [crops, state, problem, reload, lines, gone, byId, unitsOf, setUnits, add, addByName, cartOpen]
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useShop() {
  const value = useContext(Context);
  if (!value) throw new Error('useShop needs a ShopProvider');
  return value;
}
