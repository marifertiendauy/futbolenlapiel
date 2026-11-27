'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { FinishId, KitPalette } from './catalog';
import { BagDrawer } from '../components/BagDrawer';

export interface BagItem {
  id: string;
  name: string;
  finish?: FinishId;
  subtitle?: string;
  variant: string;
  price: number | null;
  qty: number;
  image?: string;
  fallbackImage?: string | null;
  palette?: KitPalette;
  badgeText?: string;
  applyFinishFilter?: boolean;
}

interface StoreContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  bag: BagItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  checkedOut: boolean;
  addToBag: (item: Omit<BagItem, 'qty'>) => void;
  updateBagQty: (idx: number, delta: number) => void;
  handleCheckout: () => void;
  totalQty: number;
  totalPrice: number;
  unpricedQty: number;
}

const BAG_STORAGE_KEY = 'futbol-en-la-piel-bag-v1';
const THEME_STORAGE_KEY = 'futbol-en-la-piel-theme-v1';

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [checkedOut, setCheckedOut] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const checkoutTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
      }
      const savedBag = window.localStorage.getItem(BAG_STORAGE_KEY);
      if (savedBag) {
        const parsed = JSON.parse(savedBag);
        if (Array.isArray(parsed)) {
          setBag(parsed);
        }
      }
    } catch {
      // Ignore storage read errors in restricted environments
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (!hydrated) return;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage write errors
    }
  }, [bag, hydrated]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    return () => {
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
      }
    };
  }, []);

  const cancelPendingCheckout = useCallback(() => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
      setCheckedOut(false);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const addToBag = useCallback(
    (incoming: Omit<BagItem, 'qty'>) => {
      cancelPendingCheckout();
      setBag((prev) => {
        const idx = prev.findIndex((item) => item.id === incoming.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
          return next;
        }
        return [...prev, { ...incoming, qty: 1 }];
      });
      setDrawerOpen(true);
    },
    [cancelPendingCheckout]
  );

  const updateBagQty = useCallback(
    (idx: number, delta: number) => {
      cancelPendingCheckout();
      setBag((prev) => {
        const next = [...prev];
        if (!next[idx]) return prev;
        const updatedQty = next[idx].qty + delta;
        if (updatedQty <= 0) {
          next.splice(idx, 1);
        } else {
          next[idx] = { ...next[idx], qty: updatedQty };
        }
        return next;
      });
    },
    [cancelPendingCheckout]
  );

  const handleCheckout = useCallback(() => {
    if (checkedOut) return;
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
    }
    setCheckedOut(true);
    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      setBag([]);
      setCheckedOut(false);
      setDrawerOpen(false);
    }, 1100);
  }, [checkedOut]);

  const totalQty = useMemo(
    () => bag.reduce((sum, item) => sum + item.qty, 0),
    [bag]
  );

  const totalPrice = useMemo(
    () =>
      bag.reduce(
        (sum, item) => sum + (item.price !== null ? item.price * item.qty : 0),
        0
      ),
    [bag]
  );

  const unpricedQty = useMemo(
    () =>
      bag.reduce((sum, item) => sum + (item.price === null ? item.qty : 0), 0),
    [bag]
  );

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      bag,
      drawerOpen,
      setDrawerOpen,
      checkedOut,
      addToBag,
      updateBagQty,
      handleCheckout,
      totalQty,
      totalPrice,
      unpricedQty,
    }),
    [
      theme,
      toggleTheme,
      bag,
      drawerOpen,
      checkedOut,
      addToBag,
      updateBagQty,
      handleCheckout,
      totalQty,
      totalPrice,
      unpricedQty,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <BagDrawer />
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
