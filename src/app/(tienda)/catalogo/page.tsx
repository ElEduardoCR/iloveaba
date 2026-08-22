"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS, bestVariant, pricePerLiter, search, type CategoryId } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { IconCheck, IconClose, IconSearch } from "@/components/Icons";

const ORDENES = ["litro", "precio-asc", "precio-desc", "nombre"] as const;
type Orden = (typeof ORDENES)[number];

const PRESENTACIONES = [
  { id: "1", label: "Botella 1 L" },
  { id: "4", label: "Garrafa 4 L" },
  { id: "20", label: "Cubeta 20 L" },
  { id: "pieza", label: "Pieza y paquete" },
];

const esCategoria = (v: string): v is CategoryId => CATEGORIES.some((c) => c.id === v);
const esPresentacion = (v: string) => PRESENTACIONES.some((p) => p.id === v);
const lista = (raw: string | null) => (raw ? raw.split(",").filter(Boolean) : []);

/** Retardo del buscador. Vive fuera del componente: no es estado ni ref de render. */
let temporizador: number | null = null;
const cancelarRetardo = () => {
  if (temporizador !== null) {
    window.clearTimeout(temporizador);
    temporizador = null;
  }
};

function CatalogoInner() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // El URL manda: así la cinta de categorías del encabezado sigue funcionando
  // aunque ya estemos parados en /catalogo (Next no remonta la página).
  const cats = lista(params.get("cat")).filter(esCategoria);
  const pres = lista(params.get("pres")).filter(esPresentacion);
  const soloExistencia = params.get("stock") === "1";
  const ordenParam = params.get("orden");
  const orden: Orden = ORDENES.includes(ordenParam as Orden) ? (ordenParam as Orden) : "litro";
  const qUrl = params.get("q") ?? "";

  const setParams = useCallback(
    (cambios: Record<string, string | null>) => {
      // Se lee de window.location para no arrastrar un valor viejo cuando
      // varios cambios caen juntos (por ejemplo el buscador con retardo).
      const sp = new URLSearchParams(window.location.search);
      for (const [clave, valor] of Object.entries(cambios)) {
        if (valor === null || valor === "") sp.delete(clave);
        else sp.set(clave, valor);
      }
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  // El buscador escribe al instante y sincroniza el URL con un pequeño retardo.
  const [borrador, setBorrador] = useState(qUrl);
  const [ultimoQ, setUltimoQ] = useState(qUrl);
  if (qUrl !== ultimoQ) {
    setUltimoQ(qUrl);
    setBorrador(qUrl);
  }
  /** Escribe al URL cancelando el retardo pendiente del buscador, para que lo
   *  que se ve en pantalla y lo que dice el URL nunca se separen. */
  const aplicar = (cambios: Record<string, string | null>) => {
    cancelarRetardo();
    setParams({ q: borrador || null, ...cambios });
  };

  const escribir = (valor: string) => {
    setBorrador(valor);
    cancelarRetardo();
    temporizador = window.setTimeout(() => setParams({ q: valor || null }), 300);
  };

  const alternar = (clave: "cat" | "pres", valor: string, actuales: string[]) => {
    const siguiente = actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor];
    aplicar({ [clave]: siguiente.join(",") || null });
  };

  const resultados = useMemo(() => {
    let list = search(borrador, PRODUCTS);

    if (cats.length) list = list.filter((p) => cats.includes(p.category));

    if (pres.length) {
      const litros = pres.filter((p) => p !== "pieza").map(Number);
      const pieza = pres.includes("pieza");
      list = list.filter((p) => p.variants.some((v) => (v.liters ? litros.includes(v.liters) : pieza)));
    }

    if (soloExistencia) list = list.filter((p) => p.variants.some((v) => v.stock > 0));

    const dato = (p: (typeof PRODUCTS)[number]) => {
      const v = bestVariant(p);
      return { ppl: pricePerLiter(v) ?? Number.POSITIVE_INFINITY, precio: v.price };
    };

    return [...list].sort((a, b) => {
      switch (orden) {
        case "litro": {
          const ka = dato(a).ppl;
          const kb = dato(b).ppl;
          return ka === kb ? a.name.localeCompare(b.name, "es") : ka - kb;
        }
        case "precio-asc":
          return dato(a).precio - dato(b).precio;
        case "precio-desc":
          return dato(b).precio - dato(a).precio;
        default:
          return a.name.localeCompare(b.name, "es");
      }
    });
  }, [borrador, cats, pres, soloExistencia, orden]);

  const chips = [
    ...cats.map((c) => ({
      k: `cat-${c}`,
      label: CATEGORIES.find((x) => x.id === c)!.name,
      off: () => alternar("cat", c, cats),
    })),
    ...pres.map((p) => ({
      k: `pres-${p}`,
      label: PRESENTACIONES.find((x) => x.id === p)!.label,
      off: () => alternar("pres", p, pres),
    })),
    ...(soloExistencia ? [{ k: "stock", label: "Con existencia", off: () => aplicar({ stock: null }) }] : []),
    ...(borrador ? [{ k: "q", label: `“${borrador}”`, off: () => escribir("") }] : []),
  ];

  const titulo = cats.length === 1 ? CATEGORIES.find((c) => c.id === cats[0])!.name : "Catálogo completo";

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
      <header className="mb-7">
        <h1 className="font-display text-[28px] font-extrabold tracking-[-0.03em] sm:text-[34px] lg:text-[40px]">
          {titulo}
        </h1>
        <p className="mt-2 text-[15.5px] text-tinta-2">
          <strong className="font-semibold text-tinta">{resultados.length}</strong>{" "}
          {resultados.length === 1 ? "producto" : "productos"} ·{" "}
          {resultados.reduce((n, p) => n + p.variants.length, 0)} presentaciones · precios más IVA
        </p>
      </header>

      <div className="grid gap-7 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start">
        <aside className="overflow-hidden rounded-xl border border-linea bg-white lg:sticky lg:top-[168px]">
          <div className="flex items-center justify-between border-b border-linea px-5 py-4">
            <span className="font-display text-[17px] font-bold">Filtros</span>
            {chips.length > 0 && (
              <button
                onClick={() => {
                  cancelarRetardo();
                  setBorrador("");
                  setParams({ cat: null, pres: null, q: null, stock: null, orden: null });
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
                value={borrador}
                onChange={(e) => escribir(e.target.value)}
                placeholder="Buscar en el catálogo"
                className="h-full flex-1 text-[14px] outline-none"
              />
            </div>
          </div>

          <Bloque titulo="PRESENTACIÓN">
            <div className="flex flex-wrap gap-2">
              {PRESENTACIONES.map((p) => {
                const on = pres.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => alternar("pres", p.id, pres)}
                    className={`h-9 rounded-md border px-3 text-[13px] font-medium transition ${
                      on ? "border-2 border-tinta bg-tinta font-semibold text-white" : "border-linea hover:border-tinta-3"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </Bloque>

          <Bloque titulo="CATEGORÍA">
            <div className="flex flex-col gap-3">
              {CATEGORIES.map((c) => {
                const on = cats.includes(c.id);
                const n = PRODUCTS.filter((p) => p.category === c.id).length;
                return (
                  <button
                    key={c.id}
                    onClick={() => alternar("cat", c.id, cats)}
                    className="flex items-center gap-3 text-left text-[14px]"
                  >
                    <span
                      className={`grid size-[19px] shrink-0 place-items-center rounded border transition ${
                        on ? "border-tinta bg-tinta text-white" : "border-linea"
                      }`}
                    >
                      {on && <IconCheck className="size-3" strokeWidth={3.4} />}
                    </span>
                    <span className="flex-1">{c.name}</span>
                    <span className="text-tinta-3">{n}</span>
                  </button>
                );
              })}
            </div>
          </Bloque>

          <Bloque titulo="DISPONIBILIDAD" last>
            <button
              onClick={() => aplicar({ stock: soloExistencia ? null : "1" })}
              className="flex items-center gap-3 text-left text-[14px]"
            >
              <span
                className={`grid size-[19px] shrink-0 place-items-center rounded border transition ${
                  soloExistencia ? "border-tinta bg-tinta text-white" : "border-linea"
                }`}
              >
                {soloExistencia && <IconCheck className="size-3" strokeWidth={3.4} />}
              </span>
              Sólo con existencia
            </button>
          </Bloque>
        </aside>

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
              <select
                value={orden}
                onChange={(e) => aplicar({ orden: e.target.value === "litro" ? null : e.target.value })}
                className="bg-transparent font-semibold outline-none"
              >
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

function Bloque({ titulo, children, last }: { titulo: string; children: React.ReactNode; last?: boolean }) {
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
