import type { Metadata } from "next";
import { Sidebar } from "@/components/admin/Chrome";

export const metadata: Metadata = {
  title: "Back office — I ♥ ABA",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-papel lg:flex">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <div className="border-b border-linea bg-white px-4 py-2 text-[12.5px] text-tinta-2 sm:px-8">
          <span className="mr-2 rounded bg-tinta px-2 py-0.5 text-[11px] font-bold text-white">DEMO</span>
          Pedidos, clientes e inventario de ejemplo. Todo vive en memoria: al recargar vuelve al estado inicial.
        </div>
        <main className="px-4 py-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
