"use client";

/**
 * Estado de la tienda y del back office: 100% en memoria.
 * No hay localStorage ni sessionStorage a propósito — al recargar la página
 * el carrito, la sesión, los pedidos y los ajustes de inventario se borran.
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
import { CLIENTE_POR_ID, PEDIDOS_SEMILLA, itemsValidos, type Cliente } from "./admin-data";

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
export type OrderStatus = "nuevo" | "surtiendo" | "ruta" | "entregado" | "cancelado";
export type Canal = "web" | "whatsapp" | "mostrador";

export type OrderLine = {
  sku: string;
  qty: number;
  unitPrice: number;
  name: string;
  variantLabel: string;
};

export type Order = {
  id: string;
  createdAt: Date;
  clienteId: string | null;
  clienteNombre: string;
  clienteTelefono: string;
  canal: Canal;
  status: OrderStatus;
  pagado: boolean;
  lines: OrderLine[];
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

export const ESTADOS: Array<{ id: OrderStatus; label: string; clase: string; punto: string }> = [
  { id: "nuevo", label: "Nuevo", clase: "bg-rojo-soft text-rojo-dark", punto: "bg-rojo" },
  { id: "surtiendo", label: "Surtiendo", clase: "bg-ambar-soft text-ambar", punto: "bg-ambar" },
  { id: "ruta", label: "En ruta", clase: "bg-tinta text-white", punto: "bg-tinta" },
  { id: "entregado", label: "Entregado", clase: "bg-verde-soft text-verde", punto: "bg-verde" },
  { id: "cancelado", label: "Cancelado", clase: "bg-linea-2 text-tinta-2", punto: "bg-tinta-3" },
];

export const ESTADO_LABEL: Record<OrderStatus, string> = Object.fromEntries(
  ESTADOS.map((e) => [e.id, e.label]),
) as Record<OrderStatus, string>;

export const CANAL_LABEL: Record<Canal, string> = {
  web: "Tienda web",
  whatsapp: "WhatsApp",
  mostrador: "Mostrador",
};

export const PAGO_LABEL: Record<PaymentMode, string> = {
  tarjeta: "Tarjeta",
  spei: "Transferencia SPEI",
  efectivo: "Efectivo",
};

/** Versión corta para las celdas de la tabla de pedidos. */
export const PAGO_CORTO: Record<PaymentMode, string> = {
  tarjeta: "Tarjeta",
  spei: "SPEI",
  efectivo: "Efectivo",
};

// ───────── Carrito ─────────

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

// ───────── Pedidos de ejemplo ─────────

function construirSemilla(): Order[] {
  return PEDIDOS_SEMILLA.map((s) => {
    const cliente = CLIENTE_POR_ID.get(s.clienteId)!;
    const lines: OrderLine[] = itemsValidos(s.items).map(([sku, qty]) => {
      const { product, variant } = BY_SKU.get(sku)!;
      return { sku, qty, unitPrice: variant.price, name: product.name, variantLabel: variant.label };
    });
    const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
    const iva = subtotal * IVA;
    return {
      id: s.id,
      createdAt: new Date(s.fecha),
      clienteId: cliente.id,
      clienteNombre: cliente.nombre,
      clienteTelefono: cliente.telefono,
      canal: s.canal,
      status: s.estado,
      pagado: s.pagado,
      lines,
      subtotal,
      iva,
      envio: s.envio,
      total: subtotal + iva + s.envio,
      delivery: s.entrega,
      slot: s.franja,
      payment: s.pago,
      invoice: s.factura,
      address: null,
    };
  });
}

// ───────── Contexto ─────────

type NuevoPedido = {
  delivery: DeliveryMode;
  slot: string;
  payment: PaymentMode;
  invoice: boolean;
  envio: number;
  address: Address | null;
};

type StoreValue = {
  lines: ResolvedLine[];
  count: number;
  subtotal: number;
  add: (sku: string, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  qtyOf: (sku: string) => number;

  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  justAdded: string | null;

  user: User | null;
  signIn: (user: User) => void;
  signOut: () => void;

  orders: Order[];
  misPedidos: Order[];
  placeOrder: (input: NuevoPedido) => Order;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  marcarPagado: (id: string) => void;

  clientes: Cliente[];

  /** Existencia vigente: la del catálogo salvo que el back office la haya movido. */
  stockOf: (sku: string) => number;
  setStock: (sku: string, unidades: number) => void;
  stockTocado: boolean;
};

const StoreContext = createContext<StoreValue | null>(null);

let folio = 4812;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, [] as CartLine[]);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>(construirSemilla);
  const [stockExtra, setStockExtra] = useState<Record<string, number>>({});

  const stockOf = useCallback(
    (sku: string) => stockExtra[sku] ?? BY_SKU.get(sku)?.variant.stock ?? 0,
    [stockExtra],
  );

  const setStock = useCallback((sku: string, unidades: number) => {
    setStockExtra((prev) => ({ ...prev, [sku]: Math.max(0, Math.round(unidades)) }));
  }, []);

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
      const orderLines: OrderLine[] = lines.map((l) => ({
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
        clienteId: null,
        clienteNombre: user?.business ?? user?.name ?? "Cliente de mostrador",
        clienteTelefono: user?.phone ?? "—",
        canal: "web",
        status: "nuevo",
        pagado: input.payment === "tarjeta",
        lines: orderLines,
        subtotal: sub,
        iva,
        total: sub + iva + input.envio,
      };
      // El pedido descuenta existencia igual que en la operación real.
      setStockExtra((prev) => {
        const next = { ...prev };
        for (const l of orderLines) {
          const actual = next[l.sku] ?? BY_SKU.get(l.sku)?.variant.stock ?? 0;
          next[l.sku] = Math.max(0, actual - l.qty);
        }
        return next;
      });
      setOrders((prev) => [order, ...prev]);
      dispatch({ type: "clear" });
      return order;
    },
    [lines, user],
  );

  const setOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);

  const marcarPagado = useCallback((id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, pagado: true } : o)));
  }, []);

  const misPedidos = useMemo(
    () => (user ? orders.filter((o) => o.clienteTelefono === user.phone) : []),
    [orders, user],
  );

  const clientes = useMemo<Cliente[]>(() => {
    const base = [...CLIENTE_POR_ID.values()];
    if (!user) return base;
    const yaEsta = base.some((c) => c.telefono === user.phone);
    if (yaEsta) return base;
    return [
      {
        id: "c-sesion",
        nombre: user.business ?? user.name,
        contacto: user.name,
        telefono: user.phone,
        tipo: user.business ? "restaurante" : "particular",
        zona: "[ZONA]",
        desde: "esta sesión",
        credito: false,
      },
      ...base,
    ];
  }, [user]);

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
      misPedidos,
      placeOrder,
      setOrderStatus,
      marcarPagado,
      clientes,
      stockOf,
      setStock,
      stockTocado: Object.keys(stockExtra).length > 0,
    }),
    [
      lines, count, subtotal, add, setQty, remove, clear, qtyOf, cartOpen, justAdded,
      user, signIn, signOut, orders, misPedidos, placeOrder, setOrderStatus, marcarPagado,
      clientes, stockOf, setStock, stockExtra,
    ],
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
