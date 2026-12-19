import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MAX_QTY } from "./order";

export type CartItem = { productId: string; quantity: number };

type CartValue = {
  items: CartItem[];
  /** False until the saved cart has been read in the browser. */
  ready: boolean;
  count: number;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "kpn-cart-v1";
const CartContext = createContext<CartValue | null>(null);

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.round(n)));

export function addToCart(items: CartItem[], productId: string, quantity = 1): CartItem[] {
  const existing = items.find((i) => i.productId === productId);
  if (existing) {
    return items.map((i) =>
      i.productId === productId ? { ...i, quantity: clampQty(i.quantity + quantity) } : i,
    );
  }
  return [...items, { productId, quantity: clampQty(quantity) }];
}

function readSaved(): CartItem[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (i): i is CartItem =>
          typeof i === "object" &&
          i !== null &&
          typeof (i as CartItem).productId === "string" &&
          typeof (i as CartItem).quantity === "number",
      )
      .map((i) => ({ productId: i.productId, quantity: clampQty(i.quantity) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readSaved());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(readSaved());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback(
    (productId: string, quantity = 1) => setItems((prev) => addToCart(prev, productId, quantity)),
    [],
  );
  const setQuantity = useCallback(
    (productId: string, quantity: number) =>
      setItems((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: clampQty(quantity) } : i)),
      ),
    [],
  );
  const remove = useCallback(
    (productId: string) => setItems((prev) => prev.filter((i) => i.productId !== productId)),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartValue>(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
    }),
    [items, ready, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
