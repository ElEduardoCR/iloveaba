"use client";

/**
 * Estado de la tienda: 100% en memoria.
 * No hay localStorage ni sessionStorage a propósito — al recargar la página
 * el carrito, la sesión y los pedidos se borran, tal como se pidió para el mockup.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { BY_SKU, IVA, type Product, type Variant } from "./catalog";

export type CartLine = { sku: string; qty: number };

export type Address = {
  alias: string;
  calle: string;
  colonia: string;
  ciudad: string;
  referencia: string;
};

export type User = {
  phone: string;
  name: string;
  business: string | null;
};

export type DeliveryMode = "domicilio" | "sucursal";
export type PaymentMode = "tarjeta" | "spei" | "efectivo";

export type Order = {
  id: string;
  createdAt: Date;
  lines: Array<{ sku: string; qty: number; unitPrice: number; name: string; variantLabel: string }>;
  subtotal: number;
  iva: number;
  envio: number;
  total: number;
  delivery: DeliveryMode;
  slot: string;
  payment: PaymentMode;
  invoice: boolean;
  address: Address | null;
};

type CartAction =
  | { type: "add"; sku: string; qty: number }
  | { type: "set"; sku: string; qty: number }
  | { type: "remove"; sku: string }
  | { type: "clear" };

function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add": {
      const existing = state.find((l) => l.sku === action.sku);
      if (!existing) return [...state, { sku: action.sku, qty: action.qty }];
      return state.map((l) => (l.sku === action.sku ? { ...l, qty: l.qty + action.qty } : l));
    }
    case "set":
      if (action.qty <= 0) return state.filter((l) => l.sku !== action.sku);
      return state.map((l) => (l.sku === action.sku ? { ...l, qty: action.qty } : l));
    case "remove":
      return state.filter((l) => l.sku !== action.sku);
    case "clear":
      return [];
  }
}

export const ENVIO_DOMICILIO = 120;
export const ENVIO_GRATIS_DESDE = 2500;

export type ResolvedLine = {
  sku: string;
  qty: number;
  product: Product;
  variant: Variant;
  lineTotal: number;
};

type StoreValue = {
  // carrito
  lines: ResolvedLine[];
  count: number;
  subtotal: number;
  add: (sku: string, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  qtyOf: (sku: string) => number;

  // UI
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  justAdded: string | null;

  // sesión
  user: User | null;
  signIn: (user: User) => void;
  signOut: () => void;

  // pedidos
  orders: Order[];
  placeOrder: (input: Omit<Order, "id" | "createdAt" | "lines" | "subtotal" | "iva" | "total">) => Order;
};

const StoreContext = createContext<StoreValue | null>(null);

let folio = 4812;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, [] as CartLine[]);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  const lines = useMemo<ResolvedLine[]>(
    () =>
      cart.flatMap((l) => {
        const found = BY_SKU.get(l.sku);
        if (!found) return [];
        return [
          {
            sku: l.sku,
            qty: l.qty,
            product: found.product,
            variant: found.variant,
            lineTotal: found.variant.price * l.qty,
          },
        ];
      }),
    [cart],
  );

  const subtotal = useMemo(() => lines.reduce((sum, l) => sum + l.lineTotal, 0), [lines]);
  const count = useMemo(() => cart.reduce((sum, l) => sum + l.qty, 0), [cart]);

  const add = useCallback((sku: string, qty = 1) => {
    dispatch({ type: "add", sku, qty });
    setJustAdded(sku);
    window.setTimeout(() => setJustAdded((current) => (current === sku ? null : current)), 1400);
  }, []);

  const setQty = useCallback((sku: string, qty: number) => dispatch({ type: "set", sku, qty }), []);
  const remove = useCallback((sku: string) => dispatch({ type: "remove", sku }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const qtyOf = useCallback((sku: string) => cart.find((l) => l.sku === sku)?.qty ?? 0, [cart]);

  const signIn = useCallback((next: User) => setUser(next), []);
  const signOut = useCallback(() => setUser(null), []);

  const placeOrder = useCallback<StoreValue["placeOrder"]>(
    (input) => {
      const orderLines = lines.map((l) => ({
        sku: l.sku,
        qty: l.qty,
        unitPrice: l.variant.price,
        name: l.product.name,
        variantLabel: l.variant.label,
      }));
      const sub = lines.reduce((sum, l) => sum + l.lineTotal, 0);
      const iva = sub * IVA;
      const order: Order = {
        ...input,
        id: `A-${folio++}`,
        createdAt: new Date(),
        lines: orderLines,
        subtotal: sub,
        iva,
        total: sub + iva + input.envio,
      };
      setOrders((prev) => [order, ...prev]);
      dispatch({ type: "clear" });
      return order;
    },
    [lines],
  );

  const value = useMemo<StoreValue>(
    () => ({
      lines,
      count,
      subtotal,
      add,
      setQty,
      remove,
      clear,
      qtyOf,
      cartOpen,
      setCartOpen,
      justAdded,
      user,
      signIn,
      signOut,
      orders,
      placeOrder,
    }),
    [lines, count, subtotal, add, setQty, remove, clear, qtyOf, cartOpen, justAdded, user, signIn, signOut, orders, placeOrder],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de <StoreProvider>");
  return ctx;
}

export function envioFor(mode: DeliveryMode, subtotal: number): number {
  if (mode === "sucursal") return 0;
  return subtotal >= ENVIO_GRATIS_DESDE ? 0 : ENVIO_DOMICILIO;
}
