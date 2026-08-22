"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { TIPO_LABEL, type Cliente } from "@/lib/admin-data";
import { ESTADOS, useStore } from "@/lib/store";
import { fechaCorta, money, moneyCorto } from "@/lib/format";
import { PageHeader } from "@/components/admin/Chrome";
import { IconClose, IconSearch, IconUser, IconWhatsapp } from "@/components/Icons";

type Ficha = Cliente & {
  pedidos: number;
  gastado: number;
  ticket: number;
  ultimo: Date | null;
  favorito: string | null;
};

function ClientesInner() {
  const params = useSearchParams();
  const { clientes, orders } = useStore();
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState<string | null>(params.get("id"));

  const fichas = useMemo<Ficha[]>(() => {
    return clientes
      .map((c) => {
        const suyos = orders.filter(
          (o) => (o.clienteId ? o.clienteId === c.id : o.clienteTelefono === c.telefono) && o.status !== "cancelado",
        );
        const gastado = suyos.reduce((n, o) => n + o.total, 0);
        const piezas = new Map<string, { nombre: string; qty: number }>();
        for (const o of suyos) {
          for (const l of o.lines) {
            const prev = piezas.get(l.sku) ?? { nombre: `${l.name} · ${l.variantLabel}`, qty: 0 };
            prev.qty += l.qty;
            piezas.set(l.sku, prev);
          }
        }
        const favorito = [...piezas.values()].sort((a, b) => b.qty - a.qty)[0]?.nombre ?? null;
        return {
          ...c,
          pedidos: suyos.length,
          gastado,
          ticket: suyos.length ? gastado / suyos.length : 0,
          ultimo: suyos.length
            ? new Date(Math.max(...suyos.map((o) => o.createdAt.getTime())))
            : null,
          favorito,
        };
      })
      .sort((a, b) => b.gastado - a.gastado);
  }, [clientes, orders]);

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return fichas;
    return fichas.filter((c) => `${c.nombre} ${c.contacto} ${c.telefono} ${TIPO_LABEL[c.tipo]}`.toLowerCase().includes(t));
  }, [fichas, q]);

  const ficha = fichas.find((c) => c.id === abierto) ?? null;
  const pedidosDeFicha = ficha
    ? orders
        .filter((o) => (o.clienteId ? o.clienteId === ficha.id : o.clienteTelefono === ficha.telefono))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    : [];

  const facturacion = fichas.reduce((n, c) => n + c.gastado, 0);
  const conCredito = fichas.filter((c) => c.credito).length;

  return (
    <>
      <PageHeader
        titulo="Clientes"
        sub={`${fichas.length} cuentas · ${conCredito} con crédito · ${moneyCorto(facturacion)} facturados`}
      >
        <div className="flex h-11 w-full items-center gap-2.5 rounded-md border border-linea bg-white px-3.5 sm:w-[300px]">
          <IconSearch className="size-4 text-tinta-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nombre, contacto o teléfono"
            className="h-full flex-1 text-[14px] outline-none"
          />
        </div>
      </PageHeader>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <div className="overflow-hidden rounded-xl border border-linea bg-white">
          <div className="hidden grid-cols-[minmax(0,1fr)_120px_80px_112px_104px] items-center gap-3 border-b border-linea bg-papel px-5 py-2.5 text-[11.5px] font-bold tracking-[0.05em] text-tinta-3 lg:grid">
            <span>CLIENTE</span>
            <span>GIRO</span>
            <span className="text-right">PEDIDOS</span>
            <span className="text-right">FACTURADO</span>
            <span className="text-right">ÚLTIMO</span>
          </div>

          {lista.length === 0 ? (
            <p className="px-5 py-16 text-center text-[15px] text-tinta-2">Ningún cliente coincide con esa búsqueda.</p>
          ) : (
            <ul className="divide-y divide-linea-2">
              {lista.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setAbierto(abierto === c.id ? null : c.id)}
                    className={`grid w-full grid-cols-1 items-center gap-2 px-5 py-3.5 text-left transition hover:bg-papel lg:grid-cols-[minmax(0,1fr)_120px_80px_112px_104px] lg:gap-3 ${
                      abierto === c.id ? "bg-papel-2" : ""
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tinta font-display text-[13px] font-bold text-white">
                        {c.nombre.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14.5px] font-medium">{c.nombre}</span>
                        <span className="block truncate text-[12.5px] text-tinta-3">
                          {c.contacto} · +52 {c.telefono}
                        </span>
                      </span>
                    </span>
                    <span className="text-[13px] text-tinta-2">
                      {TIPO_LABEL[c.tipo]}
                      {c.credito && <span className="ml-1.5 rounded bg-verde-soft px-1.5 py-0.5 text-[11px] font-bold text-verde">crédito</span>}
                    </span>
                    <span className="text-[14px] lg:text-right">{c.pedidos}</span>
                    <span className="font-display text-[15px] font-bold lg:text-right">{moneyCorto(c.gastado)}</span>
                    <span className="text-[13px] text-tinta-3 lg:text-right">
                      {c.ultimo ? fechaCorta(c.ultimo) : "—"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {ficha ? (
          <aside className="overflow-hidden rounded-xl border border-linea bg-white xl:sticky xl:top-6">
            <div className="flex items-start justify-between gap-3 border-b border-linea px-5 py-4">
              <div className="min-w-0">
                <p className="font-display text-[18px] font-bold leading-snug">{ficha.nombre}</p>
                <p className="mt-1 text-[13px] text-tinta-2">
                  {TIPO_LABEL[ficha.tipo]} · zona {ficha.zona} · cliente desde {ficha.desde}
                </p>
              </div>
              <button onClick={() => setAbierto(null)} className="rounded p-1 text-tinta-3 transition hover:bg-papel-2" aria-label="Cerrar ficha">
                <IconClose className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 divide-x divide-linea border-b border-linea">
              <Dato k="Pedidos" v={String(ficha.pedidos)} />
              <Dato k="Facturado" v={moneyCorto(ficha.gastado)} />
              <Dato k="Ticket" v={moneyCorto(ficha.ticket)} />
            </div>

            <div className="border-b border-linea px-5 py-4 text-[13.5px] text-tinta-2">
              <p className="flex items-center gap-2.5">
                <IconUser className="size-4 shrink-0" />
                {ficha.contacto}
              </p>
              <a
                href={`https://wa.me/52${ficha.telefono.replace(/\s/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 flex items-center gap-2.5 text-[#128C4A]"
              >
                <IconWhatsapp className="size-4 shrink-0" />
                +52 {ficha.telefono}
              </a>
              {ficha.favorito && (
                <p className="mt-3 rounded-md bg-papel px-3 py-2.5 text-[13px] leading-relaxed">
                  Lo que más pide: <strong className="font-semibold text-tinta">{ficha.favorito}</strong>
                </p>
              )}
              <p className="mt-2.5 text-[13px]">
                Crédito: <strong className="font-semibold text-tinta">{ficha.credito ? "aprobado" : "no tiene"}</strong>
              </p>
            </div>

            <div className="px-5 py-4">
              <p className="mb-3 text-[11.5px] font-bold tracking-[0.05em] text-tinta-3">HISTORIAL</p>
              {pedidosDeFicha.length === 0 ? (
                <p className="text-[13.5px] text-tinta-2">Todavía no ha hecho pedidos.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {pedidosDeFicha.map((o) => {
                    const estado = ESTADOS.find((e) => e.id === o.status)!;
                    return (
                      <li key={o.id}>
                        <Link
                          href={`/admin/pedidos?id=${o.id}`}
                          className="flex items-center gap-3 rounded-md border border-linea px-3 py-2.5 text-[13.5px] transition hover:border-tinta-3"
                        >
                          <span className="font-mono text-[12.5px]">#{o.id}</span>
                          <span className="text-tinta-3">{fechaCorta(o.createdAt)}</span>
                          <span className={`ml-auto rounded px-1.5 py-0.5 text-[11px] font-bold ${estado.clase}`}>
                            {estado.label}
                          </span>
                          <span className="font-display font-bold">{money(o.total)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        ) : (
          <aside className="hidden rounded-xl border border-dashed border-linea bg-white p-8 text-center xl:block">
            <IconUser className="mx-auto size-7 text-tinta-3" />
            <p className="mt-3 font-display text-[16px] font-bold">Elige un cliente</p>
            <p className="mx-auto mt-1.5 max-w-[30ch] text-[13.5px] leading-relaxed text-tinta-2">
              Aquí ves su historial, cuánto ha comprado y qué producto repite.
            </p>
          </aside>
        )}
      </div>
    </>
  );
}

function Dato({ k, v }: { k: string; v: string }) {
  return (
    <div className="px-4 py-3.5 text-center">
      <p className="text-[12px] text-tinta-3">{k}</p>
      <p className="mt-1 font-display text-[17px] font-extrabold tracking-tight">{v}</p>
    </div>
  );
}

export default function ClientesPage() {
  return (
    <Suspense fallback={<p className="text-tinta-3">Cargando clientes…</p>}>
      <ClientesInner />
    </Suspense>
  );
}
