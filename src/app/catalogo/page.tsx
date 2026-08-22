"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS, bestVariant, pricePerLiter, search, type CategoryId } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { IconCheck, IconClose, IconSearch } from "@/components/Icons";

type Orden = "litro" | "precio-asc" | "precio-desc" | "nombre";

const PRESENTACIONES = [
  { id: "1", label: "Botella 1 L", liters: 1 },
  { id: "4", label: "Garrafa 4 L", liters: 4 },
  { id: "20", label: "Cubeta 20 L", liters: 20 },
  { id: "pieza", label: "Pieza y paquete", liters: null },
];

function CatalogoInner() {
  const params = useSearchParams();
  const [cats, setCats] = useState<CategoryId[]>(() => {
    const c = params.get("cat") as CategoryId | null;
    return c && CATEGORIES.some((x) => x.id === c) ? [c] : [];
  });
  const [pres, setPres] = useState<string[]>(() => {
    const p = params.get("pres");
    return p && PRESENTACIONES.some((x) => x.id === p) ? [p] : [];
  });
  const [q, setQ] = useState(params.get("q") ?? "");
  const [soloExistencia, setSoloExistencia] = useState(false);
  const [orden, setOrden] = useState<Orden>("litro");

  const resultados = useMemo(() => {
    let list = search(q, PRODUCTS);

    if (cats.length) list = list.filter((p) => cats.includes(p.category));

    if (pres.length) {
      const litros = pres.filter((p) => p !== "pieza").map(Number);
      const pieza = pres.includes("pieza");
      list = list.filter((p) =>
        p.variants.some((v) => (v.liters ? litros.includes(v.liters) : pieza)),
      );
    }

    if (soloExistencia) list = list.filter((p) => p.variants.some((v) => v.stock > 0));

    const key = (p: (typeof PRODUCTS)[number]) => {
      const v = bestVariant(p);
      return { ppl: pricePerLiter(v) ?? Number.POSITIVE_INFINITY, price: v.price };
    };

    return [...list].sort((a, b) => {
      switch (orden) {
        case "litro": {
          const ka = key(a).ppl;
          const kb = key(b).ppl;
          if (ka === kb) return a.name.localeCompare(b.name, "es");
          return ka - kb;
        }
        case "precio-asc":
          return key(a).price - key(b).price;
        case "precio-desc":
          return key(b).price - key(a).price;
        default:
          return a.name.localeCompare(b.name, "es");
      }
    });
  }, [q, cats, pres, soloExistencia, orden]);

  const chips = [
    ...cats.map((c) => ({ k: `cat-${c}`, label: CATEGORIES.find((x) => x.id === c)!.name, off: () => setCats((v) => v.filter((x) => x !== c)) })),
    ...pres.map((p) => ({ k: `pres-${p}`, label: PRESENTACIONES.find((x) => x.id === p)!.label, off: () => setPres((v) => v.filter((x) => x !== p)) })),
    ...(soloExistencia ? [{ k: "stock", label: "Con existencia", off: () => setSoloExistencia(false) }] : []),
    ...(q ? [{ k: "q", label: `“${q}”`, off: () => setQ("") }] : []),
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <header className="mb-7">
        <h1 className="font-display text-[28px] font-extrabold tracking-[-0.03em] sm:text-[34px] lg:text-[40px]">
          {cats.length === 1 ? CATEGORIES.find((c) => c.id === cats[0])!.name : "Catálogo completo"}
        </h1>
        <p className="mt-2 text-[15.5px] text-tinta-2">
          <strong className="font-semibold text-tinta">{resultados.length}</strong>{" "}
          {resultados.length === 1 ? "producto" : "productos"} ·{" "}
          {resultados.reduce((n, p) => n + p.variants.length, 0)} presentaciones · precios más IVA
        </p>
      </header>

      <div className="grid gap-7 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start">
        {/* Filtros */}
        <aside className="overflow-hidden rounded-xl border border-linea bg-white lg:sticky lg:top-[168px]">
          <div className="flex items-center justify-between border-b border-linea px-5 py-4">
            <span className="font-display text-[17px] font-bold">Filtros</span>
            {chips.length > 0 && (
              <button
                onClick={() => {
                  setCats([]);
                  setPres([]);
                  setQ("");
                  setSoloExistencia(false);
                }}
                className="text-[13.5px] font-semibold text-rojo"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="border-b border-linea p-5">
            <div className="flex h-11 items-center gap-2.5 rounded-md border border-linea px-3">
              <IconSearch className="size-4 text-tinta-3" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar en el catálogo"
                className="h-full flex-1 text-[14px] outline-none"
              />
            </div>
          </div>

          <FilterBlock titulo="PRESENTACIÓN">
            <div className="flex flex-wrap gap-2">
              {PRESENTACIONES.map((p) => {
                const on = pres.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => setPres((v) => (on ? v.filter((x) => x !== p.id) : [...v, p.id]))}
                    className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                      on ? "border-2 border-tinta bg-tinta font-semibold text-white" : "border-linea hover:border-tinta-3"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </FilterBlock>

          <FilterBlock titulo="CATEGORÍA">
            <div className="flex flex-col gap-3">
              {CATEGORIES.map((c) => {
                const on = cats.includes(c.id);
                const n = PRODUCTS.filter((p) => p.category === c.id).length;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCats((v) => (on ? v.filter((x) => x !== c.id) : [...v, c.id]))}
                    className="flex items-center gap-3 text-left text-[14px]"
                  >
                    <span className={`grid size-[19px] shrink-0 place-items-center rounded border transition ${on ? "border-tinta bg-tinta text-white" : "border-linea"}`}>
                      {on && <IconCheck className="size-3" strokeWidth={3.4} />}
                    </span>
                    <span className="flex-1">{c.name}</span>
                    <span className="text-tinta-3">{n}</span>
                  </button>
                );
              })}
            </div>
          </FilterBlock>

          <FilterBlock titulo="DISPONIBILIDAD" last>
            <button onClick={() => setSoloExistencia((v) => !v)} className="flex items-center gap-3 text-left text-[14px]">
              <span className={`grid size-[19px] shrink-0 place-items-center rounded border transition ${soloExistencia ? "border-tinta bg-tinta text-white" : "border-linea"}`}>
                {soloExistencia && <IconCheck className="size-3" strokeWidth={3.4} />}
              </span>
              Sólo con existencia
            </button>
          </FilterBlock>
        </aside>

        {/* Resultados */}
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            {chips.map((c) => (
              <button
                key={c.k}
                onClick={c.off}
                className="flex h-8 items-center gap-2 rounded-full border border-tinta bg-white px-3 text-[13px] font-semibold transition hover:bg-papel-2"
              >
                {c.label}
                <IconClose className="size-3" strokeWidth={3} />
              </button>
            ))}
            <label className="ml-auto flex h-10 items-center gap-2 rounded-md border border-linea bg-white px-3 text-[14px]">
              <span className="text-tinta-2">Ordenar:</span>
              <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)} className="bg-transparent font-semibold outline-none">
                <option value="litro">Menor precio por litro</option>
                <option value="precio-asc">Menor precio</option>
                <option value="precio-desc">Mayor precio</option>
                <option value="nombre">Nombre A–Z</option>
              </select>
            </label>
          </div>

          {resultados.length === 0 ? (
            <div className="rounded-xl border border-dashed border-linea bg-white py-20 text-center">
              <p className="font-display text-[20px] font-bold">Nada coincide con esa búsqueda</p>
              <p className="mx-auto mt-2 max-w-[42ch] text-[15px] leading-relaxed text-tinta-2">
                El catálogo tiene {PRODUCTS.length} productos cargados. Prueba con “cloro”, “pino”, “trapeador” o quita
                algún filtro.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {resultados.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterBlock({ titulo, children, last }: { titulo: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className={`p-5 ${last ? "" : "border-b border-linea"}`}>
      <p className="mb-3.5 text-[12px] font-bold tracking-[0.06em] text-tinta-3">{titulo}</p>
      {children}
    </div>
  );
}

export default function CatalogoPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1400px] px-6 py-16 text-tinta-3">Cargando catálogo…</div>}>
      <CatalogoInner />
    </Suspense>
  );
}
