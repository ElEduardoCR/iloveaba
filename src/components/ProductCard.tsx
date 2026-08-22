"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { categoryOf, pricePerLiter, savingsVsSmallest, bestVariant, type Product } from "@/lib/catalog";
import { money, pct, perLiter } from "@/lib/format";
import { useStore } from "@/lib/store";
import { flyToCart } from "@/lib/fly";
import ProductArt from "./ProductArt";
import { IconCheck, IconPlus } from "./Icons";

export default function ProductCard({ product }: { product: Product }) {
  const { add, justAdded, stockOf } = useStore();
  const initial = bestVariant(product);
  const [sku, setSku] = useState(initial.sku);
  const btn = useRef<HTMLButtonElement>(null);

  const variant = product.variants.find((v) => v.sku === sku) ?? product.variants[0];
  const ppl = pricePerLiter(variant);
  const savings = savingsVsSmallest(product, variant);
  const existencia = stockOf(variant.sku);
  const agotado = existencia === 0;
  const added = justAdded === variant.sku;

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-linea bg-white transition hover:border-tinta-3">
      <Link href={`/producto/${product.slug}`} className="relative block bg-papel-2 p-4">
        {savings != null && savings > 0.15 && (
          <span className="absolute left-3 top-3 z-10 rounded bg-verde px-2 py-1 text-[10.5px] font-bold tracking-wide text-white">
            AHORRAS {pct(savings)} POR LITRO
          </span>
        )}
        {agotado && (
          <span className="absolute left-3 top-3 z-10 rounded bg-tinta-2 px-2 py-1 text-[10.5px] font-bold tracking-wide text-white">
            AGOTADO
          </span>
        )}
        <div className={`mx-auto flex h-[150px] w-full items-center justify-center ${agotado ? "opacity-40 grayscale" : ""}`}>
          <ProductArt art={variant.art} label={product.labelText} className="h-full w-auto" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-tinta-3">
            {categoryOf(product.category).name}
          </p>
          <Link href={`/producto/${product.slug}`} className="text-[15.5px] font-semibold leading-snug hover:text-rojo">
            {product.name}
          </Link>
        </div>

        {product.variants.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {product.variants.map((v) => (
              <button
                key={v.sku}
                onClick={() => setSku(v.sku)}
                className={`h-8 rounded-md border px-2.5 text-[12.5px] font-semibold transition ${
                  v.sku === sku
                    ? "border-tinta bg-tinta text-white"
                    : "border-linea text-tinta-2 hover:border-tinta-3"
                }`}
              >
                {v.short}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[26px] font-extrabold tracking-tight">{money(variant.price)}</span>
            <span className="text-xs text-tinta-3">+ IVA</span>
          </div>
          {ppl != null ? (
            <p className={`mt-0.5 text-[13px] font-semibold ${savings ? "text-verde" : "text-tinta-2"}`}>
              {perLiter(ppl)}
            </p>
          ) : (
            <p className="mt-0.5 text-[13px] text-tinta-2">{variant.label}</p>
          )}
          {!agotado && existencia <= 10 && (
            <p className="mt-1.5 text-[12px] font-semibold text-ambar">Sólo quedan {existencia}</p>
          )}
        </div>

        <button
          ref={btn}
          disabled={agotado}
          onClick={() => {
            add(variant.sku);
            flyToCart(btn.current);
          }}
          className={`flex h-11 items-center justify-center gap-2 rounded-md font-display text-[15px] font-bold transition ${
            agotado
              ? "cursor-not-allowed bg-linea-2 text-tinta-3"
              : added
                ? "bg-verde text-white"
                : "bg-rojo text-white hover:bg-rojo-dark"
          }`}
        >
          {agotado ? (
            "Sin existencia"
          ) : added ? (
            <>
              <IconCheck className="size-4" /> Agregado
            </>
          ) : (
            <>
              <IconPlus className="size-4" /> Agregar
            </>
          )}
        </button>
      </div>
    </div>
  );
}
