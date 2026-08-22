"use client";

import { useState } from "react";
import { IconClose } from "./Icons";

export default function DemoBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="bg-tinta text-[13px] text-white">
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-2 sm:px-6">
        <span className="hidden shrink-0 rounded bg-rojo px-2 py-0.5 text-[11px] font-bold tracking-wide sm:inline">
          DEMO
        </span>
        <p className="flex-1 leading-snug text-white/80">
          Prototipo de prueba con el catálogo real. El carrito, la sesión y los pedidos viven sólo en memoria:{" "}
          <strong className="font-semibold text-white">al recargar la página se borra todo</strong>. No se cobra nada.
        </p>
        <button
          onClick={() => setOpen(false)}
          className="shrink-0 rounded p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
          aria-label="Cerrar aviso"
        >
          <IconClose className="size-4" />
        </button>
      </div>
    </div>
  );
}
