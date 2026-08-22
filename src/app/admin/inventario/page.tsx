"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, IVA, PRODUCTS, categoryOf, pricePerLiter, type CategoryId, type Product, type Variant } from "@/lib/catalog";
import { minimoDe } from "@/lib/admin-data";
import { useStore } from "@/lib/store";
import { money, moneyCorto, perLiter } from "@/lib/format";
import { AvisoDemo, Kpi, PageHeader } from "@/components/admin/Chrome";
import { IconCheck, IconClose, IconMinus, IconPlus, IconSearch } from "@/components/Icons";

type Fila = { producto: Product; variante: Variant; existencia: number; minimo: number };
type Estado = "ok" | "bajo" | "agotado";

const estadoDe = (f: Fila): Estado => (f.existencia === 0 ? "agotado" : f.existencia <= f.minimo ? "bajo" : "ok");

const PINTA: Record<Estado, { label: string; chip: string; barra: string; borde: string }> = {
  ok: { label: "En existencia", chip: "bg-verde-soft text-verde", barra: "bg-verde", borde: "border-l-transparent" },
  bajo: { label: "Bajo el mínimo", chip: "bg-ambar-soft text-ambar", barra: "bg-ambar", borde: "border-l-ambar" },
  agotado: { label: "Agotado", chip: "bg-rojo-soft text-rojo-dark", barra: "bg-rojo", borde: "border-l-rojo" },
};

function InventarioInner() {
  const params = useSearchParams();
  const { stockOf, setStock, stockTocado } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryId | "todas">("todas");
  const [soloAlerta, setSoloAlerta] = useState(params.get("alerta") === "1");
  const [editando, setEditando] = useState<string | null>(null);

  const filas = useMemo<Fila[]>(
    () =>
      PRODUCTS.flatMap((producto) =>
        producto.variants.map((variante) => ({
          producto,
          variante,
          existencia: stockOf(variante.sku),
          minimo: minimoDe(variante),
        })),
      ),
    [stockOf],
  );

  const resumen = useMemo(() => {
    const agotados = filas.filter((f) => estadoDe(f) === "agotado").length;
    const bajos = filas.filter((f) => estadoDe(f) === "bajo").length;
    const piezas = filas.reduce((n, f) => n + f.existencia, 0);
    const valor = filas.reduce((n, f) => n + f.existencia * f.variante.price, 0);
    return { agotados, bajos, piezas, valor };
  }, [filas]);

  const lista = useMemo(() => {
    let l = filas;
    if (cat !== "todas") l = l.filter((f) => f.producto.category === cat);
    if (soloAlerta) l = l.filter((f) => estadoDe(f) !== "ok");
    const t = q.trim().toLowerCase();
    if (t) l = l.filter((f) => `${f.producto.name} ${f.variante.sku} ${f.variante.label}`.toLowerCase().includes(t));
    const orden: Record<Estado, number> = { agotado: 0, bajo: 1, ok: 2 };
    return [...l].sort((a, b) => orden[estadoDe(a)] - orden[estadoDe(b)] || a.producto.name.localeCompare(b.producto.name, "es"));
  }, [filas, cat, soloAlerta, q]);

  return (
    <>
      <PageHeader titulo="Inventario" sub={`${filas.length} presentaciones de ${PRODUCTS.length} productos`}>
        <div className="flex h-11 w-full items-center gap-2.5 rounded-md border border-linea bg-white px-3.5 sm:w-[300px]">
          <IconSearch className="size-4 text-tinta-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Producto o SKU"
            className="h-full flex-1 text-[14px] outline-none"
          />
        </div>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi etiqueta="Piezas en almacén" valor={resumen.piezas.toLocaleString("es-MX")} pie={<span className="text-tinta-3">Sumando todas las presentaciones</span>} />
        <Kpi etiqueta="Valor a precio de lista" valor={moneyCorto(resumen.valor)} pie={<span className="text-tinta-3">Sin IVA</span>} />
        <Kpi etiqueta="Bajo el mínimo" valor={String(resumen.bajos)} tono={resumen.bajos ? "aviso" : "claro"} pie={<span className="text-tinta-3">Hay que producir o comprar</span>} />
        <Kpi etiqueta="Agotados" valor={String(resumen.agotados)} tono="oscuro" pie={<span className="text-rojo font-semibold">No se pueden vender en la tienda</span>} />
      </div>

      <div className="mb-5 mt-6 flex flex-wrap items-center gap-2">
        <Chip activo={cat === "todas"} onClick={() => setCat("todas")}>
          Todas · {filas.length}
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c.id} activo={cat === c.id} onClick={() => setCat(c.id)}>
            {c.name}
          </Chip>
        ))}
        <Chip activo={soloAlerta} onClick={() => setSoloAlerta((v) => !v)}>
          Sólo lo que necesita atención · {resumen.bajos + resumen.agotados}
        </Chip>
      </div>

      <div className="overflow-hidden rounded-xl border border-linea bg-white">
        <div className="hidden grid-cols-[118px_minmax(0,1fr)_126px_190px_100px_104px_120px] items-center gap-3 border-b border-linea bg-papel px-5 py-2.5 text-[11.5px] font-bold tracking-[0.05em] text-tinta-3 xl:grid">
          <span>SKU</span>
          <span>PRODUCTO</span>
          <span>PRESENTACIÓN</span>
          <span>EXISTENCIA</span>
          <span className="text-right">SIN IVA</span>
          <span className="text-right">CON IVA</span>
          <span className="text-right">POR LITRO</span>
        </div>

        {lista.length === 0 ? (
          <p className="px-5 py-16 text-center text-[15px] text-tinta-2">Nada coincide con ese filtro.</p>
        ) : (
          <ul className="divide-y divide-linea-2">
            {lista.map((f) => {
              const estado = estadoDe(f);
              const pinta = PINTA[estado];
              const ppl = pricePerLiter(f.variante);
              const pct = Math.min(100, f.minimo ? (f.existencia / (f.minimo * 3)) * 100 : 100);
              const enEdicion = editando === f.variante.sku;
              return (
                <li
                  key={f.variante.sku}
                  className={`grid grid-cols-1 items-center gap-2.5 border-l-[3px] px-5 py-3.5 xl:grid-cols-[118px_minmax(0,1fr)_126px_190px_100px_104px_120px] xl:gap-3 ${pinta.borde}`}
                >
                  <span className="font-mono text-[12.5px]">{f.variante.sku}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14.5px] font-medium">{f.producto.name}</span>
                    <span className="block text-[12px] text-tinta-3 xl:hidden">
                      {f.variante.label} · {categoryOf(f.producto.category).name}
                    </span>
                    <span className="hidden text-[12px] text-tinta-3 xl:block">{categoryOf(f.producto.category).name}</span>
                  </span>
                  <span className="hidden text-[13.5px] text-tinta-2 xl:block">{f.variante.label}</span>

                  <span className="flex items-center gap-2.5">
                    {enEdicion ? (
                      <>
                        {/* Sin estado controlado: se lee el campo al salir de él.
                            Así Enter, clic fuera y el botón de palomita guardan igual. */}
                        <input
                          autoFocus
                          inputMode="numeric"
                          defaultValue={f.existencia}
                          onFocus={(e) => e.currentTarget.select()}
                          onBlur={(e) => {
                            const n = Number(e.currentTarget.value.replace(/\D/g, ""));
                            if (Number.isFinite(n)) setStock(f.variante.sku, n);
                            setEditando(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") e.currentTarget.blur();
                            if (e.key === "Escape") {
                              e.currentTarget.value = String(f.existencia);
                              e.currentTarget.blur();
                            }
                          }}
                          className="h-9 w-[74px] rounded-md border-2 border-tinta px-2.5 text-center font-display text-[14px] font-bold outline-none"
                        />
                        <span
                          className="grid size-9 place-items-center rounded-md bg-verde text-white"
                          title="Enter o clic fuera para guardar"
                        >
                          <IconCheck className="size-4" />
                        </span>
                        <button
                          onMouseDown={(e) => {
                            // Evita que el campo pierda el foco antes de descartar.
                            e.preventDefault();
                            const campo = e.currentTarget.parentElement?.querySelector("input");
                            if (campo) {
                              campo.value = String(f.existencia);
                              campo.blur();
                            }
                          }}
                          className="grid size-9 place-items-center rounded-md border border-linea text-tinta-2 transition hover:border-tinta"
                          aria-label="Descartar el cambio"
                        >
                          <IconClose className="size-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => setEditando(f.variante.sku)}
                          className="w-[62px] shrink-0 rounded-md border border-transparent px-1.5 py-1 text-left font-display text-[15px] font-bold transition hover:border-linea hover:bg-papel"
                          title="Editar existencia"
                        >
                          {f.existencia}
                        </button>
                        <span className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-linea-2 xl:block">
                          <span className={`block h-full rounded-full ${pinta.barra}`} style={{ width: `${pct}%` }} />
                        </span>
                        <span className="flex shrink-0 gap-1">
                          <button
                            onClick={() => setStock(f.variante.sku, f.existencia - 1)}
                            disabled={f.existencia === 0}
                            className="grid size-7 place-items-center rounded border border-linea text-tinta-2 transition hover:border-tinta disabled:opacity-30"
                            aria-label="Restar una pieza"
                          >
                            <IconMinus className="size-3" />
                          </button>
                          <button
                            onClick={() => setStock(f.variante.sku, f.existencia + 1)}
                            className="grid size-7 place-items-center rounded border border-linea text-tinta-2 transition hover:border-tinta"
                            aria-label="Sumar una pieza"
                          >
                            <IconPlus className="size-3" />
                          </button>
                        </span>
                      </>
                    )}
                  </span>

                  <span className="text-[14px] xl:text-right">{money(f.variante.price)}</span>
                  <span className="text-[13.5px] text-tinta-2 xl:text-right">{money(f.variante.price * (1 + IVA))}</span>
                  <span className="flex items-center justify-between gap-2 xl:justify-end">
                    <span className="text-[13.5px] font-semibold">{ppl != null ? perLiter(ppl) : "—"}</span>
                    <span className={`rounded px-2 py-1 text-[11px] font-bold xl:hidden ${pinta.chip}`}>{pinta.label}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <AvisoDemo>
        Los precios salen del catálogo real y no se editan aquí. Las <strong className="font-semibold text-tinta">existencias y
        los mínimos son simulados</strong> porque el catálogo del cliente no trae inventario; puedes moverlos con los
        botones o escribiendo el número, y la tienda lo respeta al instante
        {stockTocado ? " — ya moviste alguno en esta sesión" : ""}. Al recargar vuelve todo al estado inicial.
      </AvisoDemo>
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

export default function InventarioPage() {
  return (
    <Suspense fallback={<p className="text-tinta-3">Cargando inventario…</p>}>
      <InventarioInner />
    </Suspense>
  );
}
