"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoInline } from "@/components/Logo";
import { useStore } from "@/lib/store";
import {
  IconBars,
  IconChart,
  IconReceipt,
  IconTruck,
  IconUser,
} from "@/components/Icons";

const NAV = [
  { href: "/admin", label: "Resumen", icon: IconChart, exact: true },
  { href: "/admin/pedidos", label: "Pedidos", icon: IconReceipt },
  { href: "/admin/clientes", label: "Clientes", icon: IconUser },
  { href: "/admin/inventario", label: "Inventario", icon: IconBars },
];

export function Sidebar() {
  const pathname = usePathname();
  const { orders } = useStore();
  const nuevos = orders.filter((o) => o.status === "nuevo").length;

  return (
    <aside className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1 overflow-x-auto border-b border-white/10 bg-tinta px-3 lg:h-dvh lg:w-[236px] lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-visible lg:border-b-0 lg:px-0 lg:py-5">
      <div className="hidden px-5 pb-5 lg:block">
        <LogoInline className="text-[22px]" tone="light" />
        <p className="mt-1 text-[11px] font-semibold tracking-[0.11em] text-tinta-3">BACK OFFICE</p>
      </div>
      <Link href="/" className="mr-2 shrink-0 lg:hidden" aria-label="Inicio">
        <LogoInline className="text-[18px]" tone="light" />
      </Link>

      <nav className="flex items-center gap-1 lg:mt-1 lg:flex-col lg:items-stretch lg:gap-0.5 lg:border-t lg:border-white/10 lg:px-3 lg:pt-4">
        {NAV.map((item) => {
          const activo = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3 text-[14px] transition lg:h-11 lg:gap-3 lg:px-3.5 lg:text-[14.5px] ${
                activo ? "bg-white/10 font-semibold text-white" : "text-white/55 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className={`size-[18px] ${activo ? "text-rojo" : ""}`} />
              {item.label}
              {item.href === "/admin/pedidos" && nuevos > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-rojo px-1.5 text-[11px] font-bold text-white">
                  {nuevos}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/"
        className="ml-auto flex h-9 shrink-0 items-center gap-2 rounded-md border border-white/20 px-3 text-[13px] text-white/70 transition hover:bg-white/10 hover:text-white lg:ml-0 lg:mt-auto lg:mx-3 lg:h-10"
      >
        <IconTruck className="size-4" />
        Ver la tienda
      </Link>
    </aside>
  );
}

export function PageHeader({
  titulo,
  sub,
  children,
}: {
  titulo: string;
  sub: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[26px] font-extrabold tracking-[-0.028em] sm:text-[30px]">{titulo}</h1>
        <p className="mt-1.5 text-[14px] text-tinta-2">{sub}</p>
      </div>
      {children}
    </header>
  );
}

export function Kpi({
  etiqueta,
  valor,
  pie,
  tono = "claro",
}: {
  etiqueta: string;
  valor: string;
  pie?: React.ReactNode;
  tono?: "claro" | "oscuro" | "aviso";
}) {
  const estilos = {
    claro: "border border-linea bg-white",
    oscuro: "bg-tinta text-white",
    aviso: "border-[1.5px] border-ambar/40 bg-ambar-soft",
  }[tono];
  const etiquetaColor = tono === "oscuro" ? "text-white/60" : tono === "aviso" ? "text-ambar" : "text-tinta-3";
  return (
    <div className={`rounded-xl p-5 ${estilos}`}>
      <p className={`text-[13px] ${etiquetaColor}`}>{etiqueta}</p>
      <p className={`mt-2.5 font-display text-[30px] font-extrabold leading-none tracking-[-0.03em] ${tono === "aviso" ? "text-ambar" : ""}`}>
        {valor}
      </p>
      {pie && <div className="mt-2.5 text-[13px]">{pie}</div>}
    </div>
  );
}

export function AvisoDemo({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-6 rounded-lg border border-linea bg-white px-4 py-3 text-[13px] leading-relaxed text-tinta-2">
      {children}
    </p>
  );
}
