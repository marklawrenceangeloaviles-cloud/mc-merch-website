import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "mc-merch-cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => ({
    items,
    addItem(product) {
      setItems((current) => {
        const existing = current.find((item) => item.id === product.id && item.productName === product.productName);
        if (product.stockQuantity === 0 || (product.stockQuantity != null && existing?.quantity >= product.stockQuantity)) return current;
        return existing
          ? current.map((item) => item === existing ? { ...item, ...product, quantity: item.quantity + 1 } : item)
          : [...current, { ...product, quantity: 1 }];
      });
    },
    removeItem(id, name) {
      setItems((current) => current.filter((item) => !(item.id === id && item.productName === name)));
    },
    setQuantity(id, name, quantity) {
      if (quantity < 1) return;
      setItems((current) => current.map((item) => item.id === id && item.productName === name
        ? { ...item, quantity: item.stockQuantity == null ? quantity : Math.min(quantity, item.stockQuantity) }
        : item));
    },
    clear() { setItems([]); },
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
