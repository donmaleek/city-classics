"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { CartItem } from "@/lib/types";

type CartState = {
  items: CartItem[];
};

type AddItemPayload = {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  size: string;
  quantity?: number;
};

type CartAction =
  | { type: "hydrate"; payload: CartItem[] }
  | { type: "add"; payload: AddItemPayload }
  | { type: "remove"; payload: { productId: string; size: string } }
  | {
      type: "update-quantity";
      payload: { productId: string; size: string; quantity: number };
    }
  | { type: "clear" };

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (payload: AddItemPayload) => void;
  removeItem: (payload: { productId: string; size: string }) => void;
  updateQuantity: (payload: {
    productId: string;
    size: string;
    quantity: number;
  }) => void;
  clearCart: () => void;
};

const CART_STORAGE_KEY = "city-classics-cart";

const CartContext = createContext<CartContextValue | null>(null);

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return { items: action.payload };
    case "add": {
      const quantity = action.payload.quantity ?? 1;
      const existingItem = state.items.find(
        (item) =>
          item.productId === action.payload.productId && item.size === action.payload.size,
      );

      if (existingItem) {
        return {
          items: state.items.map((item) => {
            if (
              item.productId === action.payload.productId &&
              item.size === action.payload.size
            ) {
              return { ...item, quantity: item.quantity + quantity };
            }

            return item;
          }),
        };
      }

      return {
        items: [
          ...state.items,
          {
            productId: action.payload.productId,
            productName: action.payload.productName,
            productImage: action.payload.productImage,
            unitPrice: action.payload.unitPrice,
            size: action.payload.size,
            quantity,
          },
        ],
      };
    }
    case "remove":
      return {
        items: state.items.filter(
          (item) =>
            !(
              item.productId === action.payload.productId &&
              item.size === action.payload.size
            ),
        ),
      };
    case "update-quantity":
      return {
        items: state.items
          .map((item) => {
            if (
              item.productId === action.payload.productId &&
              item.size === action.payload.size
            ) {
              return { ...item, quantity: action.payload.quantity };
            }

            return item;
          })
          .filter((item) => item.quantity > 0),
      };
    case "clear":
      return { items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  useEffect(() => {
    const storedValue = localStorage.getItem(CART_STORAGE_KEY);

    if (!storedValue) {
      return;
    }

    try {
      const parsed = JSON.parse(storedValue) as CartItem[];
      if (Array.isArray(parsed)) {
        dispatch({ type: "hydrate", payload: parsed });
      }
    } catch {
      localStorage.removeItem(CART_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items]);

  const addItem = useCallback((payload: AddItemPayload) => {
    dispatch({ type: "add", payload });
  }, []);

  const removeItem = useCallback(
    (payload: { productId: string; size: string }) => {
      dispatch({ type: "remove", payload });
    },
    [],
  );

  const updateQuantity = useCallback(
    (payload: { productId: string; size: string; quantity: number }) => {
      dispatch({ type: "update-quantity", payload });
    },
    [],
  );

  const clearCart = useCallback(() => {
    dispatch({ type: "clear" });
  }, []);

  const itemCount = useMemo(() => {
    return state.items.reduce((count, item) => count + item.quantity, 0);
  }, [state.items]);

  const subtotal = useMemo(() => {
    return state.items.reduce((runningTotal, item) => {
      return runningTotal + item.unitPrice * item.quantity;
    }, 0);
  }, [state.items]);

  const value = useMemo(
    () => ({
      items: state.items,
      itemCount,
      subtotal,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [addItem, clearCart, itemCount, removeItem, state.items, subtotal, updateQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }

  return context;
}
