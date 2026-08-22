"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { IconArrowRight, IconCheck, IconReceipt, IconTruck } from "@/components/Icons";

const PAGO = { tarjeta: "Tarjeta", spei: "Transferencia SPEI", efectivo: "Efectivo al recibir" } as const;

export default function PedidosPage() {
  const { orders, user } = useStore();

  return (
    <div className="mx-auto max-w-[900px] px-4 py-10 sm:px-6">
      <h1 className="font-display text-[34px] font-extrabold tracking-[-0.03em]">Mis pedidos</h1>
      <p className="mt-2 text-[15.5px] text-tinta-2">
        {user ? `${user.business ?? user.name} · +52 ${user.phone}` : "Entra con tu teléfono para ver tu historial."}
      </p>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-linea bg-white py-20 text-center">
          <p className="font-display text-[20px] font-bold">Todavía no hay pedidos</p>
          <p className="mx-auto mt-2 max-w-[46ch] text-[15px] leading-relaxed text-tinta-2">
            Este prototipo guarda los pedidos sólo en memoria: si recargaste la página, se borraron. Haz una compra de
            prueba para verlos aquí.
          </p>
          <Link
            href="/catalogo"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-md bg-rojo px-6 font-display font-bold text-white transition hover:bg-rojo-dark"
          >
            Ir al catálogo <IconArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-5">
          {orders.map((o) => (
            <li key={o.id} className="overflow-hidden rounded-xl border border-linea bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linea px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-full bg-verde-soft text-verde">
                    <IconCheck className="size-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[15px] font-medium">#{o.id}</p>
                    <p className="text-[12.5px] text-tinta-3">
                      {o.createdAt.toLocaleString("es-MX", { dateStyle: "long", timeStyle: "short" })}
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-verde-soft px-2.5 py-1 text-[12.5px] font-bold text-verde">Confirmado</span>
              </div>

              <ul className="divide-y divide-linea-2 px-5">
                {o.lines.map((l) => (
                  <li key={l.sku} className="flex items-start justify-between gap-4 py-3 text-[14.5px]">
                    <span>
                      <span className="font-medium">{l.name}</span>
                      <span className="mt-0.5 block text-[12.5px] text-tinta-3">
                        {l.variantLabel} × {l.qty} · {money(l.unitPrice)} c/u
                      </span>
                    </span>
                    <span className="shrink-0 font-display font-bold">{money(l.unitPrice * l.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="grid gap-4 border-t border-linea bg-papel px-5 py-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2 text-[13.5px] text-tinta-2">
                  <span className="flex items-center gap-2.5">
                    <IconTruck className="size-4 shrink-0" />
                    {o.delivery === "domicilio" ? `A domicilio · ${o.slot}` : `Recoge en sucursal · ${o.slot}`}
                  </span>
                  <span className="flex items-center gap-2.5">
                    <IconReceipt className="size-4 shrink-0" />
                    {PAGO[o.payment]}
                    {o.invoice && " · con factura"}
                  </span>
                </div>
                <div className="flex flex-col gap-1 text-[13.5px] sm:text-right">
                  <span className="text-tinta-2">
                    Subtotal {money(o.subtotal)} · IVA {money(o.iva)} · Envío {o.envio === 0 ? "gratis" : money(o.envio)}
                  </span>
                  <span className="font-display text-[24px] font-extrabold tracking-tight">{money(o.total)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
