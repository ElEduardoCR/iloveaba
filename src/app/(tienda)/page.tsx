import Link from "next/link";
import { CATEGORIES, PRODUCTS, bestVariant, pricePerLiter } from "@/lib/catalog";
import { money, perLiter } from "@/lib/format";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductArt";
import { IconArrowRight, IconChart, IconDrop, IconReceipt, IconTruck } from "@/components/Icons";
import { HeartMark } from "@/components/Logo";

const HERO = [
  { slug: "cloro", art: "botella" as const, label: "CLORO", size: "h-[130px] sm:h-[170px] lg:h-[190px]" },
  { slug: "pino", art: "garrafa" as const, label: "PINO", size: "h-[164px] sm:h-[212px] lg:h-[240px]" },
  { slug: "fantastico-multiusos", art: "cubeta" as const, label: "FANTÁSTICO", size: "h-[144px] sm:h-[186px] lg:h-[210px]" },
];

export default function Home() {
  const destacados = PRODUCTS.filter((p) => p.featured);
  const cloro = PRODUCTS.find((p) => p.slug === "cloro")!;
  const cubeta = cloro.variants[0];
  const botella = cloro.variants[2];
  const ahorro = 1 - pricePerLiter(cubeta)! / pricePerLiter(botella)!;

  const conteo = (filtro: (l?: number) => boolean) =>
    PRODUCTS.filter((p) => p.variants.some((v) => filtro(v.liters))).length;

  return (
    <>
      {/* ───── Hero ───── */}
      <section className="mx-auto grid max-w-[1400px] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
        {/* columna de texto */}
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-rojo-soft px-3.5 py-1.5 text-[13px] font-semibold text-rojo-dark">
            <HeartMark className="size-3.5" />
            Fabricación propia, precio de fábrica
          </span>
          <h1 className="mt-6 font-display text-[32px] font-extrabold leading-[1.0] tracking-[-0.035em] sm:text-[46px] lg:text-[58px]">
            Todo para limpiar.
            <br />
            Por litro, garrafa
            <br />o cubeta de 20 L.
          </h1>
          <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-tinta-2 sm:text-[17px]">
            Cloro, pino, desengrasantes, trapeadores, escobas y papel institucional. Elige la presentación que te sirve y
            mira siempre <strong className="font-semibold text-tinta">cuánto te cuesta el litro</strong> antes de comprar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/catalogo"
              className="flex h-14 items-center gap-2.5 rounded-md bg-rojo px-6 font-display text-[15px] font-bold text-white transition hover:bg-rojo-dark sm:px-7 sm:text-base"
            >
              Ver los {PRODUCTS.length} productos
              <IconArrowRight className="size-[18px]" />
            </Link>
            <Link
              href="/catalogo?pres=20"
              className="flex h-14 items-center gap-2.5 rounded-md border-2 border-tinta px-5 font-display text-[15px] font-bold transition hover:bg-tinta hover:text-white sm:px-6 sm:text-base"
            >
              <IconChart className="size-[18px]" />
              Ir directo a mayoreo
            </Link>
          </div>
          <p className="mt-6 text-[13.5px] text-tinta-3">
            Todos los precios del catálogo son <strong className="font-semibold text-tinta-2">más IVA</strong>.
          </p>
        </div>

        <div className="relative flex min-w-0 items-end justify-center gap-1 sm:gap-2 lg:justify-end">
          <HeartMark className="absolute size-[260px] text-rojo/[0.09] sm:size-[380px] lg:size-[440px]" />
          {HERO.map((h) => (
            <Link key={h.slug} href={`/producto/${h.slug}`} className={`relative ${h.size} transition hover:-translate-y-1`}>
              <ProductArt art={h.art} label={h.label} className="h-full w-auto" />
            </Link>
          ))}
        </div>
      </section>

      {/* ───── Pilares ───── */}
      <section className="border-y border-linea bg-white">
        <div className="mx-auto grid max-w-[1400px] divide-linea px-4 sm:px-6 md:grid-cols-3 md:divide-x">
          {[
            {
              icon: <IconTruck className="size-6 text-rojo" />,
              t: "Entrega con camioneta propia",
              d: "Cubetas de 20 L hasta la puerta del negocio. Envío gratis desde $2,500.",
            },
            {
              icon: <IconDrop className="size-6 text-rojo" />,
              t: "Siempre ves el precio por litro",
              d: `El cloro en cubeta sale ${Math.round(ahorro * 100)}% más barato por litro que en botella. Se ve en la tarjeta.`,
            },
            {
              icon: <IconReceipt className="size-6 text-rojo" />,
              t: "Facturamos todos los pedidos",
              d: "Guarda tus datos fiscales una vez y factura cada compra automáticamente.",
            },
          ].map((p) => (
            <div key={p.t} className="flex gap-4 py-7 md:px-8 md:first:pl-0 md:last:pr-0">
              <span className="shrink-0">{p.icon}</span>
              <div>
                <p className="font-display text-[16.5px] font-bold">{p.t}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-tinta-2">{p.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ───── Presentaciones ───── */}
      <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6">
        <h2 className="font-display text-[27px] font-extrabold tracking-[-0.028em] sm:text-[32px]">Empieza por la presentación</h2>
        <p className="mt-2 text-[16px] text-tinta-2">El atajo más rápido si ya sabes cuánto necesitas.</p>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          <PresCard
            href="/catalogo?pres=1"
            art="botella"
            titulo="Botella 1 L"
            desc="Para casa o para probar un producto nuevo."
            cuenta={conteo((l) => l === 1)}
          />
          <PresCard
            href="/catalogo?pres=4"
            art="garrafa"
            titulo="Garrafa 4 L"
            desc="El equilibrio entre precio y manejo fácil."
            cuenta={conteo((l) => l === 4)}
          />
          <PresCard
            href="/catalogo?pres=20"
            art="cubeta"
            titulo="Cubeta 20 L"
            desc={`Hasta ${Math.round(ahorro * 100)}% menos por litro. Para negocio.`}
            cuenta={conteo((l) => l === 20)}
            dark
          />
        </div>
      </section>

      {/* ───── Categorías ───── */}
      <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6">
        <h2 className="font-display text-[27px] font-extrabold tracking-[-0.028em] sm:text-[32px]">Compra por categoría</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => {
            const n = PRODUCTS.filter((p) => p.category === c.id).length;
            return (
              <Link
                key={c.id}
                href={`/catalogo?cat=${c.id}`}
                className="group rounded-xl border border-linea bg-white p-5 transition hover:border-tinta"
              >
                <p className="font-display text-[16px] font-bold leading-snug group-hover:text-rojo">{c.name}</p>
                <p className="mt-1.5 text-[13.5px] text-tinta-3">{c.blurb}</p>
                <p className="mt-4 text-[13px] font-semibold text-tinta-2">{n} productos</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ───── Destacados ───── */}
      <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[27px] font-extrabold tracking-[-0.028em] sm:text-[32px]">Los más pedidos</h2>
            <p className="mt-2 text-[16px] text-tinta-2">Cambia la presentación en la misma tarjeta, sin entrar al producto.</p>
          </div>
          <Link href="/catalogo" className="hidden shrink-0 text-[15px] font-semibold text-rojo hover:text-rojo-dark sm:block">
            Ver todos →
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destacados.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* ───── Mayoreo ───── */}
      <section className="mx-auto mt-16 max-w-[1400px] px-4 sm:px-6">
        <div className="grid gap-10 rounded-2xl bg-tinta p-8 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="text-[13px] font-bold tracking-[0.09em] text-rojo">PARA NEGOCIOS</p>
            <h2 className="mt-3.5 font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.03em] text-white sm:text-[36px] lg:text-[40px]">
              Si limpias todos los días, no compres por litro.
            </h2>
            <p className="mt-4 max-w-[48ch] text-[16.5px] leading-relaxed text-white/70">
              Restaurantes, escuelas, lavanderías, hoteles y talleres: la cubeta de 20 L baja el costo por litro a menos
              de la mitad. Y si encuentras mejor precio, lo igualamos.
            </p>
            <Link
              href="/catalogo?pres=20"
              className="mt-7 inline-flex h-14 items-center gap-2.5 rounded-md bg-rojo px-7 font-display text-base font-bold text-white transition hover:bg-rojo-dark"
            >
              Ver todo en cubeta de 20 L
              <IconArrowRight className="size-[18px]" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl">
            {[
              { p: PRODUCTS.find((x) => x.slug === "cloro")! },
              { p: PRODUCTS.find((x) => x.slug === "pino")! },
              { p: PRODUCTS.find((x) => x.slug === "fantastico-multiusos")! },
              { p: PRODUCTS.find((x) => x.slug === "salvax-lavatrastes")! },
            ].map(({ p }, i) => {
              const v = bestVariant(p);
              return (
                <Link
                  key={p.slug}
                  href={`/producto/${p.slug}`}
                  className={`flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/5 ${i % 2 ? "bg-white/[0.04]" : "bg-white/[0.07]"}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-semibold text-white">{p.name}</span>
                    <span className="block text-[12.5px] text-white/50">{v.label}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block font-display text-[17px] font-bold text-white">{money(v.price)}</span>
                    <span className="block text-[12px] font-semibold text-[#4ade80]">{perLiter(pricePerLiter(v)!)}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───── Cómo funciona ───── */}
      <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6">
        <h2 className="font-display text-[27px] font-extrabold tracking-[-0.028em] sm:text-[32px]">Pedir toma menos de dos minutos</h2>
        <p className="mt-2 text-[16px] text-tinta-2">No necesitas crear contraseña ni recordar un correo.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            { n: 1, t: "Escribe tu teléfono", d: "Te llega un código de 6 dígitos por SMS. Lo escribes y ya estás dentro." },
            { n: 2, t: "Arma tu pedido", d: "Busca por producto o categoría, elige litro, garrafa o cubeta y agrega." },
            { n: 3, t: "Paga y recibe", d: "Tarjeta, transferencia SPEI o efectivo al recibir. Te avisamos por SMS.", rojo: true },
          ].map((s) => (
            <div key={s.n} className="rounded-xl border border-linea bg-white p-7">
              <span className={`grid size-11 place-items-center rounded-full font-display text-[19px] font-extrabold text-white ${s.rojo ? "bg-rojo" : "bg-tinta"}`}>
                {s.n}
              </span>
              <p className="mt-5 font-display text-[19px] font-bold">{s.t}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-tinta-2">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function PresCard({
  href,
  art,
  titulo,
  desc,
  cuenta,
  dark,
}: {
  href: string;
  art: "botella" | "garrafa" | "cubeta";
  titulo: string;
  desc: string;
  cuenta: number;
  dark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-5 rounded-xl border p-5 transition hover:-translate-y-0.5 sm:gap-6 sm:p-7 ${
        dark ? "border-tinta bg-tinta" : "border-linea bg-white hover:border-tinta"
      }`}
    >
      <div className="h-[110px] shrink-0">
        <ProductArt art={art} label="ABA" className="h-full w-auto" />
      </div>
      <div className="min-w-0">
        <p className={`font-display text-[23px] font-extrabold tracking-[-0.02em] ${dark ? "text-white" : ""}`}>{titulo}</p>
        <p className={`mt-1.5 text-[14px] leading-relaxed ${dark ? "text-white/65" : "text-tinta-2"}`}>{desc}</p>
        <span
          className={`mt-4 inline-flex h-9 items-center rounded-md border px-3.5 text-[13px] font-semibold ${
            dark ? "border-white/50 text-white" : "border-tinta"
          }`}
        >
          {cuenta} productos
        </span>
      </div>
    </Link>
  );
}
