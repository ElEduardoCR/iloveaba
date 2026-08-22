"use client";

import { useState } from "react";
import { IVA } from "@/lib/catalog";
import { money } from "@/lib/format";
import { envioFor, useStore, type DeliveryMode, type Order, type PaymentMode } from "@/lib/store";
import { IconArrowLeft, IconBank, IconCard, IconCash, IconLock, IconReceipt, IconStore, IconTruck } from "./Icons";
import SuccessOverlay from "./SuccessOverlay";

const SLOTS = ["Hoy, 9:00 – 14:00", "Hoy, 14:00 – 19:00", "Mañana, 9:00 – 14:00"];

export default function CheckoutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, subtotal, placeOrder, user } = useStore();
  const [delivery, setDelivery] = useState<DeliveryMode>("domicilio");
  const [slot, setSlot] = useState(SLOTS[0]);
  const [payment, setPayment] = useState<PaymentMode>("tarjeta");
  const [invoice, setInvoice] = useState(true);
  const [done, setDone] = useState<{ order: Order; origin: { x: number; y: number } } | null>(null);

  if (!open && !done) return null;

  const envio = envioFor(delivery, subtotal);
  const iva = subtotal * IVA;
  const total = subtotal + iva + envio;

  function confirm(e: React.MouseEvent<HTMLButtonElement>) {
    const order = placeOrder({
      delivery,
      slot,
      payment,
      invoice,
      envio,
      address:
        delivery === "domicilio"
          ? {
              alias: user?.business ?? "Casa",
              calle: "[CALLE Y NÚMERO]",
              colonia: "[COLONIA]",
              ciudad: "[CIUDAD]",
              referencia: "[REFERENCIA]",
            }
          : null,
    });
    setDone({ order, origin: { x: e.clientX, y: e.clientY } });
  }

  return (
    <>
      {open && !done && (
        <div className="fixed inset-0 z-[60] flex justify-center overflow-y-auto bg-papel">
          <div className="w-full max-w-[980px] px-4 py-6 sm:px-6 sm:py-10">
            <div className="mb-7 flex items-center gap-4">
              <button onClick={onClose} className="flex size-10 items-center justify-center rounded-full border border-linea bg-white transition hover:bg-papel-2" aria-label="Volver">
                <IconArrowLeft className="size-4" />
              </button>
              <div>
                <h1 className="font-display text-[26px] font-extrabold tracking-tight">Entrega y pago</h1>
                <p className="text-[13.5px] text-tinta-3">
                  {user ? `${user.business ?? user.name} · +52 ${user.phone}` : "Revisa antes de confirmar"}
                </p>
              </div>
              <span className="ml-auto hidden items-center gap-2 text-[13px] text-tinta-2 sm:flex">
                <IconLock className="size-4 text-verde" /> Pago cifrado
              </span>
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
              <div className="flex flex-col gap-5">
                {/* Entrega */}
                <section className="rounded-xl border border-linea bg-white p-6">
                  <h2 className="mb-4 flex items-center gap-3 font-display text-[19px] font-bold">
                    <span className="flex size-7 items-center justify-center rounded-full bg-tinta text-[13px] font-bold text-white">1</span>
                    ¿Cómo lo recibes?
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Option
                      active={delivery === "domicilio"}
                      onClick={() => setDelivery("domicilio")}
                      icon={<IconTruck className="size-5" />}
                      title="Entrega a domicilio"
                      sub={subtotal >= 2500 ? "Gratis por tu monto" : `${money(120)} · gratis desde ${money(2500)}`}
                    />
                    <Option
                      active={delivery === "sucursal"}
                      onClick={() => setDelivery("sucursal")}
                      icon={<IconStore className="size-5" />}
                      title="Recoger en sucursal"
                      sub="Sin costo · listo en 30 min"
                    />
                  </div>

                  <p className="mb-3 mt-6 text-[12.5px] font-bold uppercase tracking-wide text-tinta-3">
                    {delivery === "domicilio" ? "¿Cuándo te lo llevamos?" : "¿Cuándo pasas por él?"}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {SLOTS.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSlot(s)}
                        className={`rounded-lg border p-4 text-left transition ${
                          slot === s ? "border-2 border-tinta" : "border-linea hover:border-tinta-3"
                        }`}
                      >
                        <span className="block text-[14.5px] font-semibold">{s}</span>
                        <span className="mt-0.5 block text-[12.5px] text-tinta-3">Disponible</span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Pago */}
                <section className="rounded-xl border border-linea bg-white p-6">
                  <h2 className="mb-4 flex items-center gap-3 font-display text-[19px] font-bold">
                    <span className="flex size-7 items-center justify-center rounded-full bg-tinta text-[13px] font-bold text-white">2</span>
                    ¿Cómo pagas?
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Option active={payment === "tarjeta"} onClick={() => setPayment("tarjeta")} icon={<IconCard className="size-5" />} title="Tarjeta" sub="Débito o crédito" />
                    <Option active={payment === "spei"} onClick={() => setPayment("spei")} icon={<IconBank className="size-5" />} title="SPEI" sub="Transferencia bancaria" />
                    <Option active={payment === "efectivo"} onClick={() => setPayment("efectivo")} icon={<IconCash className="size-5" />} title="Efectivo" sub="Al recibir" />
                  </div>

                  {payment === "tarjeta" && (
                    <div className="mt-4 grid gap-3 rounded-lg bg-papel p-4 sm:grid-cols-[1.6fr_1fr_1fr]">
                      <Field label="Número de tarjeta" placeholder="4242 4242 4242 4242" />
                      <Field label="Vence" placeholder="MM / AA" />
                      <Field label="CVV" placeholder="•••" />
                      <p className="text-[12.5px] text-tinta-3 sm:col-span-3">
                        Campos de muestra: en el prototipo no se procesa ningún cobro.
                      </p>
                    </div>
                  )}
                </section>

                {/* Factura */}
                <section className="rounded-xl border border-linea bg-white p-6">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="flex items-center gap-3 font-display text-[19px] font-bold">
                      <span className="flex size-7 items-center justify-center rounded-full bg-tinta text-[13px] font-bold text-white">3</span>
                      <span>
                        Necesito factura
                        <span className="block text-[13.5px] font-normal text-tinta-2">Se emite al confirmar el pago.</span>
                      </span>
                    </h2>
                    <button
                      onClick={() => setInvoice((v) => !v)}
                      className={`flex h-8 w-14 shrink-0 items-center rounded-full p-[3px] transition ${invoice ? "justify-end bg-tinta" : "justify-start bg-linea"}`}
                      aria-label="Alternar factura"
                    >
                      <span className="size-[26px] rounded-full bg-white" />
                    </button>
                  </div>
                  {invoice && (
                    <div className="mt-4 flex items-start gap-3 rounded-lg border border-linea p-4 text-[14px] leading-relaxed text-tinta-2">
                      <IconReceipt className="mt-0.5 size-4 shrink-0" />
                      <span>
                        <strong className="block font-semibold text-tinta">[RAZÓN SOCIAL]</strong>
                        RFC [RFC] · Uso de CFDI G03 · Enviar a [CORREO]
                      </span>
                    </div>
                  )}
                </section>
              </div>

              {/* Resumen */}
              <aside className="rounded-xl border border-linea bg-white lg:sticky lg:top-6">
                <div className="border-b border-linea px-5 py-4">
                  <h2 className="font-display text-[18px] font-bold">Tu pedido</h2>
                </div>
                <ul className="max-h-[260px] divide-y divide-linea-2 overflow-y-auto px-5">
                  {lines.map((l) => (
                    <li key={l.sku} className="flex items-start justify-between gap-3 py-3 text-[14px]">
                      <span className="leading-snug">
                        <span className="font-medium">{l.product.name}</span>
                        <span className="mt-0.5 block text-[12.5px] text-tinta-3">
                          {l.variant.label} × {l.qty}
                        </span>
                      </span>
                      <span className="shrink-0 font-display font-bold">{money(l.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-2.5 border-t border-linea px-5 py-4 text-[14.5px]">
                  <Row label="Subtotal" value={money(subtotal)} />
                  <Row label="Envío" value={envio === 0 ? "Gratis" : money(envio)} accent={envio === 0} />
                  <Row label="IVA 16%" value={money(iva)} />
                </div>
                <div className="border-t border-linea bg-papel px-5 py-5">
                  <div className="mb-4 flex items-baseline justify-between">
                    <span className="font-display text-[18px] font-bold">Total</span>
                    <span className="font-display text-[30px] font-extrabold tracking-tight">{money(total)}</span>
                  </div>
                  <button
                    onClick={confirm}
                    className="flex h-[56px] w-full items-center justify-center gap-2.5 rounded-md bg-rojo font-display text-[16.5px] font-bold text-white transition hover:bg-rojo-dark active:scale-[0.985]"
                  >
                    <IconLock className="size-[18px]" />
                    Confirmar y pagar
                  </button>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-tinta-3">
                    Te enviamos un SMS al confirmar y otro cuando el pedido salga a ruta.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}

      {done && (
        <SuccessOverlay
          order={done.order}
          origin={done.origin}
          onClose={() => {
            setDone(null);
            onClose();
          }}
        />
      )}
    </>
  );
}

function Option({
  active,
  onClick,
  icon,
  title,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  sub: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition ${
        active ? "border-2 border-tinta" : "border-linea hover:border-tinta-3"
      }`}
    >
      <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${active ? "border-[6px] border-tinta" : "border-linea"}`} />
      <span className={`shrink-0 ${active ? "text-tinta" : "text-tinta-2"}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-[14.5px] font-semibold leading-tight">{title}</span>
        <span className="mt-1 block text-[12px] leading-tight text-tinta-3">{sub}</span>
      </span>
    </button>
  );
}

function Field({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12.5px] font-semibold text-tinta-2">{label}</span>
      <input placeholder={placeholder} className="h-12 w-full rounded-md border border-linea bg-white px-3.5 text-[15px] outline-none focus:border-tinta" />
    </label>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-tinta-2">{label}</span>
      <span className={accent ? "font-semibold text-verde" : "font-medium"}>{value}</span>
    </div>
  );
}
