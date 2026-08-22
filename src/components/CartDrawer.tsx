"use client";

import Link from "next/link";
import { useState } from "react";
import { IVA } from "@/lib/catalog";
import { money, perLiter } from "@/lib/format";
import { pricePerLiter } from "@/lib/catalog";
import { ENVIO_GRATIS_DESDE, useStore } from "@/lib/store";
import ProductArt from "./ProductArt";
import AuthModal from "./AuthModal";
import CheckoutSheet from "./CheckoutSheet";
import { IconArrowRight, IconCart, IconClose, IconMinus, IconPlus } from "./Icons";

export default function CartDrawer() {
  const { lines, subtotal, count, setQty, remove, cartOpen, setCartOpen, user, stockOf } = useStore();
  const [authOpen, setAuthOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);

  const iva = subtotal * IVA;
  const falta = Math.max(0, ENVIO_GRATIS_DESDE - subtotal);
  const progreso = Math.min(100, (subtotal / ENVIO_GRATIS_DESDE) * 100);

  function goToCheckout() {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    setCartOpen(false);
    setCheckout(true);
  }

  return (
    <>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="aba-fade-in absolute inset-0 bg-tinta/50" onClick={() => setCartOpen(false)} />

          <aside className="aba-slide-in relative flex h-full w-full max-w-[440px] flex-col bg-white">
            <header className="flex items-center justify-between border-b border-linea px-5 py-4">
              <h2 className="font-display text-[20px] font-bold">
                Tu pedido {count > 0 && <span className="text-tinta-3">· {count} pz</span>}
              </h2>
              <button onClick={() => setCartOpen(false)} className="rounded-md p-1.5 text-tinta-2 transition hover:bg-papel-2" aria-label="Cerrar carrito">
                <IconClose />
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-papel-2 text-tinta-3">
                  <IconCart className="size-7" />
                </span>
                <p className="font-display text-[19px] font-bold">Tu carrito está vacío</p>
                <p className="text-[14.5px] leading-relaxed text-tinta-2">
                  Empieza por el cloro o el pino: la cubeta de 20 L sale hasta la mitad por litro.
                </p>
                <Link
                  href="/catalogo"
                  onClick={() => setCartOpen(false)}
                  className="mt-2 flex h-12 items-center gap-2 rounded-md bg-rojo px-6 font-display font-bold text-white transition hover:bg-rojo-dark"
                >
                  Ver catálogo <IconArrowRight className="size-4" />
                </Link>
              </div>
            ) : (
              <>
                <div className="border-b border-linea bg-papel px-5 py-3">
                  {falta > 0 ? (
                    <p className="text-[13px] text-tinta-2">
                      Te faltan <strong className="font-semibold text-tinta">{money(falta)}</strong> para envío gratis
                    </p>
                  ) : (
                    <p className="text-[13px] font-semibold text-verde">Tu pedido ya tiene envío gratis</p>
                  )}
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-linea">
                    <div className="h-full rounded-full bg-verde transition-[width] duration-500" style={{ width: `${progreso}%` }} />
                  </div>
                </div>

                <ul className="flex-1 divide-y divide-linea-2 overflow-y-auto px-5">
                  {lines.map((l) => {
                    const ppl = pricePerLiter(l.variant);
                    return (
                      <li key={l.sku} className="flex gap-3.5 py-4">
                        <Link
                          href={`/producto/${l.product.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="grid size-[68px] shrink-0 place-items-center rounded-lg bg-papel-2 p-2"
                        >
                          <ProductArt art={l.variant.art} label={l.product.labelText} className="h-full w-auto" />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <p className="text-[14.5px] font-semibold leading-snug">{l.product.name}</p>
                          <p className="mt-0.5 text-[12.5px] text-tinta-3">
                            {l.variant.label}
                            {ppl != null && ` · ${perLiter(ppl)}`}
                          </p>

                          <div className="mt-2.5 flex items-center gap-3">
                            <div className="flex h-9 items-center rounded-md border border-linea">
                              <button onClick={() => setQty(l.sku, l.qty - 1)} className="grid h-full w-9 place-items-center text-tinta-2 transition hover:text-tinta" aria-label="Quitar uno">
                                <IconMinus className="size-3.5" />
                              </button>
                              <span className="w-7 text-center text-[14px] font-semibold">{l.qty}</span>
                              <button
                                onClick={() => setQty(l.sku, Math.min(l.qty + 1, stockOf(l.sku)))}
                                disabled={l.qty >= stockOf(l.sku)}
                                className="grid h-full w-9 place-items-center text-tinta-2 transition hover:text-tinta disabled:opacity-30"
                                aria-label="Agregar uno"
                              >
                                <IconPlus className="size-3.5" />
                              </button>
                            </div>
                            <button onClick={() => remove(l.sku)} className="text-[12.5px] text-tinta-3 transition hover:text-rojo">
                              Quitar
                            </button>
                          </div>
                        </div>

                        <span className="shrink-0 font-display text-[16px] font-bold">{money(l.lineTotal)}</span>
                      </li>
                    );
                  })}
                </ul>

                <footer className="border-t border-linea px-5 py-5">
                  <div className="flex flex-col gap-2 text-[14.5px]">
                    <div className="flex justify-between">
                      <span className="text-tinta-2">Subtotal</span>
                      <span className="font-medium">{money(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-tinta-2">IVA 16%</span>
                      <span className="font-medium">{money(iva)}</span>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between border-t border-linea pt-3">
                      <span className="font-display text-[17px] font-bold">Total</span>
                      <span className="font-display text-[26px] font-extrabold tracking-tight">{money(subtotal + iva)}</span>
                    </div>
                    <p className="text-right text-[12px] text-tinta-3">Envío se calcula en el siguiente paso</p>
                  </div>

                  <button
                    onClick={goToCheckout}
                    className="mt-4 flex h-[54px] w-full items-center justify-center gap-2.5 rounded-md bg-rojo font-display text-base font-bold text-white transition hover:bg-rojo-dark active:scale-[0.985]"
                  >
                    {user ? "Ir a pagar" : "Entrar y pagar"}
                    <IconArrowRight className="size-[18px]" />
                  </button>
                  <button onClick={() => setCartOpen(false)} className="mt-2.5 h-11 w-full rounded-md text-[14.5px] font-semibold text-tinta-2 transition hover:bg-papel-2">
                    Seguir comprando
                  </button>
                </footer>
              </>
            )}
          </aside>
        </div>
      )}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onDone={() => {
          setCartOpen(false);
          setCheckout(true);
        }}
      />
      <CheckoutSheet open={checkout} onClose={() => setCheckout(false)} />
    </>
  );
}
