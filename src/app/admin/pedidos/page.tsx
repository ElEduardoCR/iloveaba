"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CANAL_LABEL,
  ESTADOS,
  PAGO_CORTO,
  PAGO_LABEL,
  useStore,
  type Order,
  type OrderStatus,
} from "@/lib/store";
import { fechaCorta, fechaHora, money, soloHora } from "@/lib/format";
import { PageHeader } from "@/components/admin/Chrome";
import { IconCheck, IconClose, IconReceipt, IconSearch, IconStore, IconTruck } from "@/components/Icons";

const SIGUIENTE: Partial<Record<OrderStatus, { a: OrderStatus; label: string }>> = {
  nuevo: { a: "surtiendo", label: "Mandar a surtir" },
  surtiendo: { a: "ruta", label: "Marcar en ruta" },
  ruta: { a: "entregado", label: "Marcar entregado" },
};

function PedidosInner() {
  const params = useSearchParams();
  const { orders, setOrderStatus, marcarPagado } = useStore();

  const [filtro, setFiltro] = useState<OrderStatus | "todos">(() => {
    const e = params.get("estado");
    return ESTADOS.some((x) => x.id === e) ? (e as OrderStatus) : "todos";
  });
  const [soloPendientes, setSoloPendientes] = useState(params.get("pago") === "pendiente");
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState<string | null>(params.get("id"));

  const lista = useMemo(() => {
    let l = [...orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    if (filtro !== "todos") l = l.filter((o) => o.status === filtro);
    if (soloPendientes) l = l.filter((o) => !o.pagado && o.status !== "cancelado");
    const term = q.trim().toLowerCase();
    if (term) {
      l = l.filter((o) =>
        `${o.id} ${o.clienteNombre} ${o.clienteTelefono}`.toLowerCase().includes(term),
      );
    }
    return l;
  }, [orders, filtro, soloPendientes, q]);

  const detalle = orders.find((o) => o.id === abierto) ?? null;
  const conteo = (id: OrderStatus) => orders.filter((o) => o.status === id).length;

  return (
    <>
      <PageHeader titulo="Pedidos" sub={`${orders.length} en total · ${conteo("nuevo")} sin atender`}>
        <div className="flex h-11 w-full items-center gap-2.5 rounded-md border border-linea bg-white px-3.5 sm:w-[300px]">
          <IconSearch className="size-4 text-tinta-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Folio, cliente o teléfono"
            className="h-full flex-1 text-[14px] outline-none"
          />
        </div>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Chip activo={filtro === "todos"} onClick={() => setFiltro("todos")}>
          Todos · {orders.length}
        </Chip>
        {ESTADOS.map((e) => (
          <Chip key={e.id} activo={filtro === e.id} onClick={() => setFiltro(e.id)}>
            <span className={`size-[7px] rounded-full ${e.punto}`} />
            {e.label} · {conteo(e.id)}
          </Chip>
        ))}
        <Chip activo={soloPendientes} onClick={() => setSoloPendientes((v) => !v)}>
          Sin pago confirmado
        </Chip>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <div className="overflow-hidden rounded-xl border border-linea bg-white">
          <div className="hidden grid-cols-[92px_minmax(0,1fr)_120px_110px_112px] items-center gap-3 border-b border-linea bg-papel px-5 py-2.5 text-[11.5px] font-bold tracking-[0.05em] text-tinta-3 lg:grid">
            <span>FOLIO</span>
            <span>CLIENTE</span>
            <span>PAGO</span>
            <span className="text-right">TOTAL</span>
            <span className="text-right">ESTADO</span>
          </div>

          {lista.length === 0 ? (
            <p className="px-5 py-16 text-center text-[15px] text-tinta-2">Ningún pedido coincide con ese filtro.</p>
          ) : (
            <ul className="divide-y divide-linea-2">
              {lista.map((o) => {
                const estado = ESTADOS.find((e) => e.id === o.status)!;
                const activo = o.id === abierto;
                return (
                  <li key={o.id}>
                    <button
                      onClick={() => setAbierto(activo ? null : o.id)}
                      className={`grid w-full grid-cols-1 items-center gap-2 px-5 py-3.5 text-left transition hover:bg-papel lg:grid-cols-[92px_minmax(0,1fr)_120px_110px_112px] lg:gap-3 ${
                        activo ? "bg-papel-2" : ""
                      } ${o.status === "nuevo" ? "border-l-[3px] border-l-rojo" : "border-l-[3px] border-l-transparent"}`}
                    >
                      <span className="font-mono text-[13px]">#{o.id}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14.5px] font-medium">{o.clienteNombre}</span>
                        <span className="block text-[12.5px] text-tinta-3">
                          {fechaCorta(o.createdAt)} · {soloHora(o.createdAt)} · {CANAL_LABEL[o.canal]}
                        </span>
                      </span>
                      <span className="text-[12.5px]">
                        <span
                          className={`inline-flex items-center rounded px-2 py-1 font-semibold ${
                            o.pagado ? "bg-verde-soft text-verde" : "bg-ambar-soft text-ambar"
                          }`}
                        >
                          {o.pagado ? "Pagado" : `${PAGO_CORTO[o.payment]} pendiente`}
                        </span>
                      </span>
                      <span className="font-display text-[15px] font-bold lg:text-right">{money(o.total)}</span>
                      <span className="lg:text-right">
                        <span className={`inline-flex rounded px-2 py-1 text-[11.5px] font-bold ${estado.clase}`}>
                          {estado.label}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Detalle order={detalle} onEstado={setOrderStatus} onPagado={marcarPagado} onCerrar={() => setAbierto(null)} />
      </div>
    </>
  );
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] transition ${
        activo ? "border-tinta bg-tinta font-semibold text-white" : "border-linea bg-white hover:border-tinta-3"
      }`}
    >
      {children}
    </button>
  );
}

function Detalle({
  order,
  onEstado,
  onPagado,
  onCerrar,
}: {
  order: Order | null;
  onEstado: (id: string, s: OrderStatus) => void;
  onPagado: (id: string) => void;
  onCerrar: () => void;
}) {
  if (!order) {
    return (
      <aside className="hidden rounded-xl border border-dashed border-linea bg-white p-8 text-center xl:block">
        <IconReceipt className="mx-auto size-7 text-tinta-3" />
        <p className="mt-3 font-display text-[16px] font-bold">Elige un pedido</p>
        <p className="mx-auto mt-1.5 max-w-[30ch] text-[13.5px] leading-relaxed text-tinta-2">
          Aquí aparece el detalle, con lo que lleva y el botón para moverlo de estado.
        </p>
      </aside>
    );
  }

  const estado = ESTADOS.find((e) => e.id === order.status)!;
  const paso = SIGUIENTE[order.status];

  return (
    <aside className="overflow-hidden rounded-xl border border-linea bg-white xl:sticky xl:top-6">
      <div className="flex items-start justify-between gap-3 border-b border-linea px-5 py-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[15px]">#{order.id}</span>
            <span className={`rounded px-2 py-0.5 text-[11.5px] font-bold ${estado.clase}`}>{estado.label}</span>
          </div>
          <p className="mt-1 text-[12.5px] text-tinta-3">
            {fechaHora(order.createdAt)} · {CANAL_LABEL[order.canal]}
          </p>
        </div>
        <button onClick={onCerrar} className="rounded p-1 text-tinta-3 transition hover:bg-papel-2" aria-label="Cerrar detalle">
          <IconClose className="size-4" />
        </button>
      </div>

      <div className="border-b border-linea px-5 py-4">
        <p className="font-display text-[17px] font-bold">{order.clienteNombre}</p>
        <p className="mt-0.5 text-[13.5px] text-tinta-2">+52 {order.clienteTelefono}</p>
        {order.clienteId && (
          <Link href={`/admin/clientes?id=${order.clienteId}`} className="mt-2 inline-block text-[13px] font-semibold text-rojo">
            Ver ficha del cliente →
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-2.5 border-b border-linea px-5 py-4 text-[13.5px] text-tinta-2">
        <span className="flex items-start gap-2.5">
          {order.delivery === "domicilio" ? <IconTruck className="mt-0.5 size-4 shrink-0" /> : <IconStore className="mt-0.5 size-4 shrink-0" />}
          {order.delivery === "domicilio" ? "A domicilio" : "Recoge en sucursal"} · {order.slot}
        </span>
        <span className="flex items-start gap-2.5">
          <IconReceipt className="mt-0.5 size-4 shrink-0" />
          {PAGO_LABEL[order.payment]}
          {order.invoice ? " · con factura" : " · sin factura"}
        </span>
      </div>

      <div className="border-b border-linea px-5 py-4">
        <p className="mb-3 text-[11.5px] font-bold tracking-[0.05em] text-tinta-3">
          ARTÍCULOS · {order.lines.reduce((n, l) => n + l.qty, 0)} PZ
        </p>
        <ul className="flex flex-col gap-3">
          {order.lines.map((l) => (
            <li key={l.sku} className="flex items-start justify-between gap-3 text-[13.5px]">
              <span className="min-w-0">
                <span className="block leading-snug">{l.name}</span>
                <span className="mt-0.5 block text-[12.5px] text-tinta-3">
                  {l.variantLabel} × {l.qty} · {money(l.unitPrice)} c/u
                </span>
              </span>
              <span className="shrink-0 font-display font-bold">{money(l.unitPrice * l.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-1.5 border-t border-linea-2 pt-3 text-[13.5px]">
          <Renglon k="Subtotal" v={money(order.subtotal)} />
          <Renglon k="Envío" v={order.envio === 0 ? "Gratis" : money(order.envio)} />
          <Renglon k="IVA 16%" v={money(order.iva)} />
          <div className="mt-1 flex items-baseline justify-between border-t border-linea-2 pt-2.5">
            <span className="font-display text-[15px] font-bold">Total</span>
            <span className="font-display text-[22px] font-extrabold tracking-tight">{money(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 px-5 py-4">
        {!order.pagado && order.status !== "cancelado" && (
          <button
            onClick={() => onPagado(order.id)}
            className="flex h-11 items-center justify-center gap-2 rounded-md bg-verde font-display text-[14.5px] font-bold text-white transition hover:brightness-110"
          >
            <IconCheck className="size-4" />
            Confirmar el pago
          </button>
        )}
        {paso && (
          <button
            onClick={() => onEstado(order.id, paso.a)}
            className="flex h-11 items-center justify-center gap-2 rounded-md bg-rojo font-display text-[14.5px] font-bold text-white transition hover:bg-rojo-dark"
          >
            {paso.label}
          </button>
        )}
        {order.status !== "cancelado" && order.status !== "entregado" && (
          <button
            onClick={() => onEstado(order.id, "cancelado")}
            className="h-11 rounded-md border border-linea text-[14px] font-semibold text-tinta-2 transition hover:border-rojo hover:text-rojo"
          >
            Cancelar pedido
          </button>
        )}
        {order.status === "entregado" && (
          <p className="rounded-md bg-verde-soft px-4 py-3 text-center text-[13.5px] font-semibold text-verde">
            Pedido cerrado
          </p>
        )}
      </div>
    </aside>
  );
}

function Renglon({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-tinta-2">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}

export default function PedidosAdminPage() {
  return (
    <Suspense fallback={<p className="text-tinta-3">Cargando pedidos…</p>}>
      <PedidosInner />
    </Suspense>
  );
}
