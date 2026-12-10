"use client";
/* eslint-disable react-hooks/set-state-in-effect -- Hydrate once from browser-only storage after SSR; report storage write failures without replacing the cart. The ready gate prevents overwriting saved data. */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  CART_KEY,
  emptyCart,
  restoreCart,
  setQuantity,
  type CartState,
} from "@/lib/cart";
type CartContextValue = CartState & {
  ready: boolean;
  storageWarning: boolean;
  updateQuantity: (sku: string, quantity: number) => void;
  setMember: (value: boolean) => void;
  clear: () => void;
};
const CartContext = createContext<CartContextValue | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(emptyCart);
  const [ready, setReady] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setCart(restoreCart(JSON.parse(raw)));
    } catch {
      setStorageWarning(true);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      setStorageWarning(true);
    }
  }, [cart, ready]);
  return (
    <CartContext.Provider
      value={{
        ...cart,
        ready,
        storageWarning,
        updateQuantity: (sku, quantity) =>
          setCart((current) => ({
            ...current,
            items: setQuantity(current.items, sku, quantity),
          })),
        setMember: (isMember) =>
          setCart((current) => ({ ...current, isMember })),
        clear: () => setCart(emptyCart),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
