import Link from "next/link";
import { CATEGORIES, CONTACT } from "@/lib/catalog";
import { LogoInline } from "./Logo";
import { IconWhatsapp } from "./Icons";

export default function Footer() {
  return (
    <footer className="mt-20 bg-tinta text-white/70">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div>
          <LogoInline className="text-[26px]" tone="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Productos de limpieza para casa, negocio e industria. Más de 600 productos en catálogo.
          </p>
          <a
            href={CONTACT.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2.5 rounded-md bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95"
          >
            <IconWhatsapp className="size-5" />
            {CONTACT.whatsapp} · {CONTACT.vendedor}
          </a>
        </div>

        <div className="md:col-span-2">
          <p className="mb-4 text-[13px] font-bold tracking-[0.08em] text-white">CATÁLOGO</p>
          <div className="grid gap-y-2 text-sm sm:grid-cols-2">
            {CATEGORIES.map((c) => (
              <Link key={c.id} href={`/catalogo?cat=${c.id}`} className="transition hover:text-white">
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-4 text-[13px] font-bold tracking-[0.08em] text-white">TU CUENTA</p>
          <div className="grid gap-y-2 text-sm">
            <Link href="/pedidos" className="transition hover:text-white">
              Mis pedidos
            </Link>
            <Link href="/admin" className="transition hover:text-white">
              Back office (interno)
            </Link>
            <span>Entrar con mi teléfono</span>
            <span>Datos de facturación</span>
            <span>Precios de mayoreo</span>
          </div>
          <p className="mt-6 rounded-md bg-white/5 p-3 text-xs leading-relaxed">
            Todos los precios del catálogo son <strong className="text-white">más IVA</strong>. El IVA se calcula al
            confirmar el pedido.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} I ♥ ABA. Mejoramos o igualamos precio de la competencia.</span>
          <span className="text-white/40">Prototipo de prueba — los datos no se guardan.</span>
        </div>
      </div>
    </footer>
  );
}
