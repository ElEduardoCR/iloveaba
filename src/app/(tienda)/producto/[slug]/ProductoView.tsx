"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { IVA, categoryOf, pricePerLiter, savingsVsSmallest, bestVariant, type Product } from "@/lib/catalog";
import { money, pct, perLiter } from "@/lib/format";
import { useStore } from "@/lib/store";
import { flyToCart } from "@/lib/fly";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import { IconCheck, IconMinus, IconPlus, IconReceipt, IconStore, IconTruck } from "@/components/Icons";
import { HeartMark } from "@/components/Logo";

export default function ProductoView({ product, relacionados }: { product: Product; relacionados: Product[] }) {
  const { add, setCartOpen, stockOf } = useStore();
  const [sku, setSku] = useState(bestVariant(product).sku);
  const [qty, setQty] = useState(1);
  const [ok, setOk] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  const variant = product.variants.find((v) => v.sku === sku)!;
  const ppl = pricePerLiter(variant);
  const existencia = stockOf(variant.sku);
  const agotado = existencia === 0;
  const cat = categoryOf(product.category);
  const totalLinea = variant.price * qty;

  function agregar() {
    if (agotado) return;
    add(variant.sku, qty);
    flyToCart(btn.current);
    setOk(true);
    window.setTimeout(() => setOk(false), 1600);
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-[13.5px] text-tinta-3">
        <Link href="/" className="hover:text-tinta">
          Inicio
        </Link>
        <span>/</span>
        <Link href="/catalogo" className="hover:text-tinta">
          Catálogo
        </Link>
        <span>/</span>
        <Link href={`/catalogo?cat=${product.category}`} className="hover:text-tinta">
          {cat.name}
        </Link>
        <span>/</span>
        <span className="font-medium text-tinta">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_480px] lg:items-start">
        {/* Galería */}
        <div>
          <div className="relative flex h-[420px] items-center justify-center overflow-hidden rounded-2xl border border-linea bg-white sm:h-[500px]">
            <HeartMark className="absolute size-[300px] text-rojo/[0.07]" />
            <div className={`relative h-[78%] ${agotado ? "opacity-40 grayscale" : ""}`}>
              <ProductArt art={variant.art} label={product.labelText} className="h-full w-auto" />
            </div>
          </div>

          {product.variants.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.variants.map((v) => (
                <button
                  key={v.sku}
                  onClick={() => {
                    setSku(v.sku);
                    setQty(1);
                  }}
                  className={`grid size-[86px] place-items-center rounded-lg border bg-white p-2.5 transition ${
                    v.sku === sku ? "border-2 border-tinta" : "border-linea hover:border-tinta-3"
                  }`}
                  aria-label={v.label}
                >
                  <ProductArt art={v.art} label={product.labelText} className="h-full w-auto" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Compra */}
        <div>
          <p className="text-[12.5px] font-semibold uppercase tracking-wide text-tinta-3">
            {cat.name} · SKU {variant.sku}
          </p>
          <h1 className="mt-2 font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-[34px] lg:text-[38px]">
            {product.name}
          </h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-tinta-2">{product.tagline}</p>

          {product.variants.length > 1 && (
            <>
              <p className="mb-3 mt-7 font-display text-[17px] font-bold">Elige tu presentación</p>
              <div className="flex flex-col gap-2.5">
                {product.variants.map((v) => {
                  const p = pricePerLiter(v);
                  const s = savingsVsSmallest(product, v);
                  const on = v.sku === sku;
                  return (
                    <button
                      key={v.sku}
                      onClick={() => {
                        setSku(v.sku);
                        setQty(1);
                      }}
                      className={`relative flex items-center gap-4 rounded-lg border bg-white p-4 text-left transition ${
                        on ? "border-2 border-tinta" : "border-linea hover:border-tinta-3"
                      }`}
                    >
                      {s != null && s > 0.15 && (
                        <span className="absolute -top-2.5 left-14 rounded-full bg-verde px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-white">
                          MEJOR PRECIO POR LITRO
                        </span>
                      )}
                      <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-[6px] border-tinta" : "border-linea"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15.5px] font-semibold">{v.label}</span>
                        <span className="mt-0.5 block text-[13px] text-tinta-3">
                          {(() => {
                            const e = stockOf(v.sku);
                            return e === 0 ? "Sin existencia" : e <= 10 ? `Sólo quedan ${e}` : `${e} disponibles`;
                          })()}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block font-display text-[19px] font-extrabold">{money(v.price)}</span>
                        {p != null && (
                          <span className={`mt-0.5 block text-[12.5px] font-semibold ${s ? "text-verde" : "text-tinta-3"}`}>
                            {perLiter(p)}
                            {s != null && s > 0 && ` · −${pct(s)}`}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className="mt-6 rounded-xl border border-linea bg-white p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-[32px] font-extrabold leading-none tracking-[-0.03em] sm:text-[38px]">{money(totalLinea)}</span>
                  <span className="text-[13.5px] text-tinta-3">+ IVA</span>
                </div>
                <p className="mt-2 text-[13.5px] text-tinta-2">
                  Con IVA {money(totalLinea * (1 + IVA))}
                  {ppl != null && ` · ${perLiter(ppl)}`}
                </p>
              </div>

              <div className="flex h-[52px] shrink-0 items-center rounded-lg border border-linea">
                <button onClick={() => setQty((n) => Math.max(1, n - 1))} className="grid h-full w-11 place-items-center text-tinta-2 transition hover:text-tinta" aria-label="Menos">
                  <IconMinus />
                </button>
                <span className="w-10 text-center font-display text-[18px] font-bold">{qty}</span>
                <button
                  onClick={() => setQty((n) => Math.min(existencia, n + 1))}
                  disabled={qty >= existencia}
                  className="grid h-full w-11 place-items-center text-tinta-2 transition hover:text-tinta disabled:opacity-30"
                  aria-label="Más"
                >
                  <IconPlus />
                </button>
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                ref={btn}
                onClick={agregar}
                disabled={agotado}
                className={`flex h-[56px] flex-1 items-center justify-center gap-2.5 rounded-md font-display text-[16.5px] font-bold transition active:scale-[0.985] ${
                  agotado ? "cursor-not-allowed bg-linea-2 text-tinta-3" : ok ? "bg-verde text-white" : "bg-rojo text-white hover:bg-rojo-dark"
                }`}
              >
                {agotado ? (
                  "Sin existencia"
                ) : ok ? (
                  <>
                    <IconCheck className="size-5" /> Agregado al pedido
                  </>
                ) : (
                  <>
                    <IconPlus className="size-5" /> Agregar al pedido
                  </>
                )}
              </button>
              {!agotado && (
                <button
                  onClick={() => {
                    add(variant.sku, qty);
                    setCartOpen(true);
                  }}
                  className="h-[56px] shrink-0 rounded-md border-2 border-tinta px-5 font-display text-[15.5px] font-bold transition hover:bg-tinta hover:text-white"
                >
                  Comprar ya
                </button>
              )}
            </div>

            <ul className="mt-5 flex flex-col gap-2.5 border-t border-linea pt-5 text-[14px]">
              <li className="flex items-start gap-3">
                <IconTruck className="mt-0.5 size-[17px] shrink-0 text-verde" />
                <span>
                  <strong className="font-semibold">Entrega el mismo día</strong> en pedidos antes de las [HORA]. Gratis
                  desde {money(2500)}.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <IconStore className="mt-0.5 size-[17px] shrink-0 text-tinta-2" />
                <span>O recoge sin costo en [DIRECCIÓN DE SUCURSAL], listo en 30 min.</span>
              </li>
              <li className="flex items-start gap-3">
                <IconReceipt className="mt-0.5 size-[17px] shrink-0 text-tinta-2" />
                <span>Con factura. Tarjeta, transferencia SPEI o efectivo al recibir.</span>
              </li>
            </ul>
          </div>

          <div className="mt-5 overflow-hidden rounded-xl border border-linea bg-white">
            <p className="border-b border-linea px-5 py-3.5 font-display text-[15.5px] font-bold">Presentaciones y precios</p>
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[12px] font-bold tracking-wide text-tinta-3">
                  <th className="px-5 py-2.5 font-bold">PRESENTACIÓN</th>
                  <th className="px-5 py-2.5 text-right font-bold">SIN IVA</th>
                  <th className="px-5 py-2.5 text-right font-bold">CON IVA</th>
                  <th className="px-5 py-2.5 text-right font-bold">POR LITRO</th>
                </tr>
              </thead>
              <tbody>
                {product.variants.map((v) => {
                  const p = pricePerLiter(v);
                  return (
                    <tr key={v.sku} className="border-t border-linea-2">
                      <td className="px-5 py-3 font-medium">{v.label}</td>
                      <td className="px-5 py-3 text-right">{money(v.price)}</td>
                      <td className="px-5 py-3 text-right text-tinta-2">{money(v.price * (1 + IVA))}</td>
                      <td className="px-5 py-3 text-right font-semibold">{p != null ? perLiter(p) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-[26px] font-extrabold tracking-[-0.025em]">Más de {cat.name.toLowerCase()}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relacionados.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
