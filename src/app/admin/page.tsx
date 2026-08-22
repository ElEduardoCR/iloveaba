"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PRODUCTS } from "@/lib/catalog";
import { minimoDe } from "@/lib/admin-data";
import { ESTADOS, useStore } from "@/lib/store";
import { fechaCorta, money, moneyCorto, soloHora } from "@/lib/format";
import { AvisoDemo, Kpi, PageHeader } from "@/components/admin/Chrome";
import { IconArrowRight } from "@/components/Icons";

const DIA_MS = 24 * 60 * 60 * 1000;

export default function ResumenPage() {
  const { orders, clientes, stockOf } = useStore();

  const datos = useMemo(() => {
    const vivos = orders.filter((o) => o.status !== "cancelado");
    const masReciente = orders.reduce((max, o) => Math.max(max, o.createdAt.getTime()), 0);
    const corteHoy = new Date(masReciente);
    corteHoy.setHours(0, 0, 0, 0);

    const deHoy = vivos.filter((o) => o.createdAt.getTime() >= corteHoy.getTime());
    const deAyer = vivos.filter(
      (o) =>
        o.createdAt.getTime() >= corteHoy.getTime() - DIA_MS && o.createdAt.getTime() < corteHoy.getTime(),
    );

    const suma = (list: typeof orders) => list.reduce((n, o) => n + o.total, 0);
    const ventaHoy = suma(deHoy);
    const ventaAyer = suma(deAyer);

    const porSurtir = orders.filter((o) => o.status === "nuevo" || o.status === "surtiendo").length;
    const porCobrar = orders.filter((o) => !o.pagado && o.status !== "cancelado");

    // Inventario
    const filas = PRODUCTS.flatMap((p) => p.variants.map((v) => ({ p, v })));
    const bajos = filas.filter(({ v }) => {
      const e = stockOf(v.sku);
      return e > 0 && e <= minimoDe(v);
    });
    const agotados = filas.filter(({ v }) => stockOf(v.sku) === 0);

    // Lo más vendido (piezas)
    const piezas = new Map<string, { nombre: string; presentacion: string; qty: number; importe: number }>();
    for (const o of vivos) {
      for (const l of o.lines) {
        const prev = piezas.get(l.sku) ?? { nombre: l.name, presentacion: l.variantLabel, qty: 0, importe: 0 };
        prev.qty += l.qty;
        prev.importe += l.unitPrice * l.qty;
        piezas.set(l.sku, prev);
      }
    }
    const top = [...piezas.values()].sort((a, b) => b.importe - a.importe).slice(0, 5);

    return {
      deHoy,
      ventaHoy,
      ventaAyer,
      ticket: deHoy.length ? ventaHoy / deHoy.length : 0,
      porSurtir,
      porCobrar,
      bajos,
      agotados,
      top,
      recientes: [...orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 6),
    };
  }, [orders, stockOf]);

  const delta = datos.ventaAyer ? datos.ventaHoy / datos.ventaAyer - 1 : null;

  return (
    <>
      <PageHeader titulo="Resumen" sub={`${orders.length} pedidos · ${clientes.length} clientes · ${PRODUCTS.length} productos`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          etiqueta="Pedidos del día"
          valor={String(datos.deHoy.length)}
          pie={<span className="text-tinta-3">Sin contar cancelados</span>}
        />
        <Kpi
          etiqueta="Vendido en el día"
          valor={moneyCorto(datos.ventaHoy)}
          pie={
            delta === null ? (
              <span className="text-tinta-3">Con IVA y envío</span>
            ) : (
              <span className={delta >= 0 ? "font-semibold text-verde" : "font-semibold text-rojo"}>
                {delta >= 0 ? "▲" : "▼"} {Math.abs(Math.round(delta * 100))}% contra el día anterior
              </span>
            )
          }
        />
        <Kpi
          etiqueta="Ticket promedio"
          valor={moneyCorto(datos.ticket)}
          pie={<span className="text-tinta-3">{datos.deHoy.length} pedidos del día</span>}
        />
        <Kpi
          etiqueta="Por surtir ahora"
          valor={String(datos.porSurtir)}
          tono="oscuro"
          pie={
            <Link href="/admin/pedidos?estado=nuevo" className="font-semibold text-rojo">
              Abrir la lista →
            </Link>
          }
        />
      </div>

      {(datos.porCobrar.length > 0 || datos.bajos.length > 0 || datos.agotados.length > 0) && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {datos.porCobrar.length > 0 && (
            <div className="rounded-xl border-[1.5px] border-ambar/40 bg-ambar-soft p-5">
              <p className="font-display text-[16px] font-bold text-ambar">
                {datos.porCobrar.length} {datos.porCobrar.length === 1 ? "pedido" : "pedidos"} sin pago confirmado
              </p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ambar/85">
                Suman {money(datos.porCobrar.reduce((n, o) => n + o.total, 0))}. Son transferencias SPEI o efectivo
                contra entrega que todavía no se marcan como pagados.
              </p>
              <Link href="/admin/pedidos?pago=pendiente" className="mt-3 inline-block text-[13.5px] font-semibold text-ambar underline">
                Revisar cobros pendientes
              </Link>
            </div>
          )}
          {(datos.bajos.length > 0 || datos.agotados.length > 0) && (
            <div className="rounded-xl border border-linea bg-white p-5">
              <p className="font-display text-[16px] font-bold">
                {datos.agotados.length} agotados · {datos.bajos.length} bajo el mínimo
              </p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-tinta-2">
                {datos.agotados.length > 0
                  ? `Sin existencia: ${datos.agotados.slice(0, 3).map(({ p, v }) => `${p.name} ${v.short}`).join(", ")}${datos.agotados.length > 3 ? "…" : ""}.`
                  : "Nada agotado ahora mismo."}
              </p>
              <Link href="/admin/inventario?alerta=1" className="mt-3 inline-block text-[13.5px] font-semibold text-rojo">
                Ir a inventario →
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border border-linea bg-white">
          <div className="flex items-center justify-between border-b border-linea px-5 py-4">
            <h2 className="font-display text-[17px] font-bold">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="flex items-center gap-1.5 text-[13.5px] font-semibold text-rojo">
              Ver todos <IconArrowRight className="size-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-linea-2">
            {datos.recientes.map((o) => {
              const estado = ESTADOS.find((e) => e.id === o.status)!;
              return (
                <li key={o.id}>
                  <Link href={`/admin/pedidos?id=${o.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-papel">
                    <span className="w-[76px] shrink-0 font-mono text-[13px]">#{o.id}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] font-medium">{o.clienteNombre}</span>
                      <span className="block text-[12.5px] text-tinta-3">
                        {fechaCorta(o.createdAt)} · {soloHora(o.createdAt)} · {o.lines.length} productos
                      </span>
                    </span>
                    <span className={`shrink-0 rounded px-2 py-1 text-[11.5px] font-bold ${estado.clase}`}>{estado.label}</span>
                    <span className="w-[92px] shrink-0 text-right font-display text-[15px] font-bold">{money(o.total)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="overflow-hidden rounded-xl border border-linea bg-white">
          <div className="border-b border-linea px-5 py-4">
            <h2 className="font-display text-[17px] font-bold">Lo que más deja</h2>
            <p className="mt-0.5 text-[12.5px] text-tinta-3">Por importe vendido, sin IVA</p>
          </div>
          <ul className="divide-y divide-linea-2">
            {datos.top.map((t, i) => (
              <li key={`${t.nombre}-${t.presentacion}`} className="flex items-center gap-3.5 px-5 py-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-papel-2 font-display text-[13px] font-bold text-tinta-2">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{t.nombre}</span>
                  <span className="block text-[12.5px] text-tinta-3">
                    {t.presentacion} · {t.qty} pz
                  </span>
                </span>
                <span className="shrink-0 font-display text-[14.5px] font-bold">{money(t.importe)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <AvisoDemo>
        Las cifras salen de los pedidos de ejemplo más los que hagas tú en la tienda durante esta sesión. “El día” se
        calcula sobre la fecha del pedido más reciente del sistema, no sobre la fecha real, para que el resumen se vea
        igual siempre que abras el prototipo.
      </AvisoDemo>
    </>
  );
}
