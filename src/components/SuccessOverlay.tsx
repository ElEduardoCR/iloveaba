"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Order } from "@/lib/store";
import { money } from "@/lib/format";

/**
 * Confirmación de compra estilo Mercado Libre: un círculo verde nace en el
 * punto donde se hizo clic, inunda la pantalla y encima aparece la palomita.
 */
export default function SuccessOverlay({
  order,
  origin,
  onClose,
}: {
  order: Order;
  origin: { x: number; y: number };
  onClose: () => void;
}) {
  // Cuánto tiene que crecer el círculo para tapar la pantalla desde el punto
  // donde se hizo clic. El círculo base mide 40 px de diámetro (radio 20).
  const [scale] = useState(() => {
    if (typeof window === "undefined") return 60;
    const { innerWidth: w, innerHeight: h } = window;
    const far = Math.max(
      Math.hypot(origin.x, origin.y),
      Math.hypot(w - origin.x, origin.y),
      Math.hypot(origin.x, h - origin.y),
      Math.hypot(w - origin.x, h - origin.y),
    );
    return (far / 20) * 1.06;
  });

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const piezas = order.lines.reduce((n, l) => n + l.qty, 0);

  const entrega = useMemo(
    () => (order.delivery === "domicilio" ? `Llega ${order.slot.toLowerCase()}` : `Recoges ${order.slot.toLowerCase()}`),
    [order],
  );

  const pago =
    order.payment === "tarjeta"
      ? "Pagado con tarjeta"
      : order.payment === "spei"
        ? "Te mandamos la CLABE para el SPEI"
        : "Pagas en efectivo al recibir";

  return (
    <div className="fixed inset-0 z-[90] overflow-hidden">
      {/* la ola verde */}
      <div
        className="aba-wash absolute size-10 rounded-full bg-exito"
        style={
          {
            left: origin.x - 20,
            top: origin.y - 20,
            "--aba-scale": scale,
          } as React.CSSProperties
        }
      />

      {/* contenido */}
      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-white">
        <div className="relative mb-8">
          <span className="aba-ring absolute inset-0 rounded-full border-2 border-white/70" style={{ animationDelay: "460ms" }} />
          <span className="aba-ring absolute inset-0 rounded-full border-2 border-white/50" style={{ animationDelay: "640ms" }} />
          <div className="aba-pop flex size-[104px] items-center justify-center rounded-full bg-white/15 ring-2 ring-white/40" style={{ animationDelay: "260ms" }}>
            <svg viewBox="0 0 24 24" className="aba-check size-14" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12.5l5 5L20 6.5" />
            </svg>
          </div>
        </div>

        <p className="aba-rise text-[13px] font-bold uppercase tracking-[0.18em] text-white/70" style={{ animationDelay: "520ms" }}>
          Pedido {order.id}
        </p>
        <h2 className="aba-rise mt-3 max-w-[16ch] font-display text-[40px] font-extrabold leading-[1.02] tracking-tight sm:text-[54px]" style={{ animationDelay: "600ms" }}>
          ¡Listo! Tu compra está confirmada
        </h2>
        <p className="aba-rise mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-white/85" style={{ animationDelay: "680ms" }}>
          {entrega}. {pago}.
        </p>

        <div className="aba-rise mt-8 w-full max-w-[420px] rounded-xl bg-white/12 p-5 backdrop-blur-sm" style={{ animationDelay: "760ms" }}>
          <div className="flex items-center justify-between text-[14.5px] text-white/80">
            <span>
              {piezas} {piezas === 1 ? "pieza" : "piezas"} · {order.lines.length}{" "}
              {order.lines.length === 1 ? "producto" : "productos"}
            </span>
            <span>IVA {money(order.iva)}</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-white/20 pt-3">
            <span className="font-display text-lg font-bold">Total</span>
            <span className="font-display text-[34px] font-extrabold tracking-tight">{money(order.total)}</span>
          </div>
        </div>

        <div className="aba-rise mt-8 flex w-full max-w-[420px] flex-col gap-3 sm:flex-row" style={{ animationDelay: "840ms" }}>
          <Link
            href="/pedidos"
            onClick={onClose}
            className="flex h-[52px] flex-1 items-center justify-center rounded-md bg-white font-display text-[15.5px] font-bold text-exito-dark transition hover:bg-white/90"
          >
            Ver mi pedido
          </Link>
          <button
            onClick={onClose}
            className="h-[52px] flex-1 rounded-md border-2 border-white/60 font-display text-[15.5px] font-bold text-white transition hover:bg-white/10"
          >
            Seguir comprando
          </button>
        </div>

        <p className="aba-rise mt-7 text-[13px] text-white/60" style={{ animationDelay: "920ms" }}>
          Prototipo de prueba: no se cobró nada y el pedido se borra al recargar.
        </p>
      </div>
    </div>
  );
}
