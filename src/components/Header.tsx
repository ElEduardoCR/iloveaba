"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { LogoBadge } from "./Logo";
import { IconCart, IconSearch, IconUser } from "./Icons";
import AuthModal from "./AuthModal";

export default function Header() {
  const { count, subtotal, setCartOpen, user, signOut } = useStore();
  const [q, setQ] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    router.push(q.trim() ? `/catalogo?q=${encodeURIComponent(q.trim())}` : "/catalogo");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-linea bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-3 sm:px-6 lg:gap-8">
          <Link href="/" className="shrink-0" aria-label="Inicio">
            <LogoBadge className="h-11 w-auto sm:h-12" />
          </Link>

          <form onSubmit={submit} className="hidden flex-1 md:block">
            <div className="flex h-12 items-center overflow-hidden rounded-md border-2 border-tinta bg-white">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Busca cloro, pino, trapeador, cubeta 20 L…"
                className="h-full flex-1 px-4 text-[15px] outline-none"
                aria-label="Buscar productos"
              />
              <button type="submit" className="flex h-full w-14 items-center justify-center bg-tinta text-white transition hover:bg-rojo" aria-label="Buscar">
                <IconSearch className="size-5" />
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <div className="relative">
              <button
                onClick={() => (user ? setMenuOpen((v) => !v) : setAuthOpen(true))}
                className="flex items-center gap-2.5 rounded-md px-2 py-1.5 transition hover:bg-papel-2"
              >
                <IconUser className="size-6" />
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-[11px] text-tinta-3">{user ? "Tu cuenta" : "Entra con tu teléfono"}</span>
                  <span className="block text-sm font-semibold">{user ? user.name.split(" ")[0] : "Mi cuenta"}</span>
                </span>
              </button>
              {user && menuOpen && (
                <div className="aba-fade-in absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-lg border border-linea bg-white shadow-lg">
                  <div className="border-b border-linea px-4 py-3">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-tinta-3">{user.business ?? `+52 ${user.phone}`}</p>
                  </div>
                  <Link href="/pedidos" onClick={() => setMenuOpen(false)} className="block px-4 py-2.5 text-sm transition hover:bg-papel-2">
                    Mis pedidos
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      setMenuOpen(false);
                    }}
                    className="block w-full px-4 py-2.5 text-left text-sm text-rojo transition hover:bg-papel-2"
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>

            <button
              id="cart-anchor"
              onClick={() => setCartOpen(true)}
              className="flex h-12 items-center gap-2.5 rounded-md bg-tinta px-3 text-white transition hover:bg-rojo sm:px-4"
            >
              <span className="relative flex">
                <IconCart className="size-6" />
                {count > 0 && (
                  <span
                    key={count}
                    className="aba-bump absolute -right-2 -top-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-rojo px-1.5 text-[11px] font-bold text-white"
                  >
                    {count}
                  </span>
                )}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-[11px] text-white/60">Tu pedido</span>
                <span className="block font-display text-[15px] font-bold">{money(subtotal)}</span>
              </span>
            </button>
          </div>
        </div>

        <nav className="aba-no-bar mx-auto flex max-w-[1400px] items-center gap-1 overflow-x-auto px-4 pb-2 sm:px-6 md:pb-0">
          <Link
            href="/catalogo"
            className="shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition hover:bg-papel-2"
          >
            Todo el catálogo
          </Link>
          <span className="mx-1 hidden h-5 w-px shrink-0 bg-linea md:block" />
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/catalogo?cat=${c.id}`}
              className="shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm text-tinta-2 transition hover:bg-papel-2 hover:text-tinta"
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <form onSubmit={submit} className="px-4 pb-3 md:hidden">
          <div className="flex h-11 items-center overflow-hidden rounded-md border-2 border-tinta bg-white">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Busca cloro, pino, cubeta 20 L…"
              className="h-full flex-1 px-3 text-sm outline-none"
              aria-label="Buscar productos"
            />
            <button type="submit" className="flex h-full w-12 items-center justify-center bg-tinta text-white" aria-label="Buscar">
              <IconSearch className="size-4" />
            </button>
          </div>
        </form>
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
