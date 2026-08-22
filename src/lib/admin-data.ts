/**
 * Datos de ejemplo para el back office.
 * El catálogo del cliente no trae clientes, pedidos ni inventario, así que esto
 * es material de demostración: fijo y determinista (no se genera al azar) para
 * que el prototipo se vea igual en cada carga y no dependa de la fecha.
 * Los SKUs y los precios sí salen del catálogo real.
 */

import { BY_SKU, type Variant } from "./catalog";

export type ClienteTipo = "restaurante" | "lavanderia" | "escuela" | "hotel" | "estetica" | "autolavado" | "abarrotes" | "particular";

export type Cliente = {
  id: string;
  nombre: string;
  contacto: string;
  telefono: string;
  tipo: ClienteTipo;
  zona: string;
  desde: string;
  credito: boolean;
};

export const TIPO_LABEL: Record<ClienteTipo, string> = {
  restaurante: "Restaurante",
  lavanderia: "Lavandería",
  escuela: "Escuela",
  hotel: "Hotel",
  estetica: "Estética",
  autolavado: "Autolavado",
  abarrotes: "Abarrotes",
  particular: "Particular",
};

export const CLIENTES: Cliente[] = [
  { id: "c-01", nombre: "Cocina Doña Mari", contacto: "María Elena Ruiz", telefono: "639 118 8841", tipo: "restaurante", zona: "Centro", desde: "marzo 2025", credito: true },
  { id: "c-02", nombre: "Lavandería La Espuma", contacto: "Laura Martínez", telefono: "639 204 4471", tipo: "lavanderia", zona: "Norte", desde: "enero 2025", credito: true },
  { id: "c-03", nombre: "Colegio Benito Juárez", contacto: "Ing. Rafael Ochoa", telefono: "639 155 1290", tipo: "escuela", zona: "Sur", desde: "agosto 2024", credito: true },
  { id: "c-04", nombre: "Hotel Casa Verde", contacto: "Adriana Sáenz", telefono: "639 177 6004", tipo: "hotel", zona: "Centro", desde: "noviembre 2024", credito: true },
  { id: "c-05", nombre: "Taquería El Fogón", contacto: "Jorge Domínguez", telefono: "639 190 7712", tipo: "restaurante", zona: "Norte", desde: "junio 2025", credito: false },
  { id: "c-06", nombre: "Estética Nube", contacto: "Paulina Ríos", telefono: "639 133 2218", tipo: "estetica", zona: "Centro", desde: "abril 2026", credito: false },
  { id: "c-07", nombre: "Autolavado Splash", contacto: "Kevin Terrazas", telefono: "639 166 3390", tipo: "autolavado", zona: "Sur", desde: "febrero 2026", credito: false },
  { id: "c-08", nombre: "Abarrotes La Central", contacto: "Doña Chuy Herrera", telefono: "639 141 5527", tipo: "abarrotes", zona: "Centro", desde: "septiembre 2025", credito: true },
];

export const CLIENTE_POR_ID = new Map(CLIENTES.map((c) => [c.id, c]));

/** Existencia mínima sugerida por tipo de presentación. Simulada. */
export function minimoDe(v: Variant): number {
  if (v.liters === 20) return 15;
  if (v.liters === 4) return 25;
  if (v.liters === 1) return 35;
  return 20;
}

export type SemillaPedido = {
  id: string;
  clienteId: string;
  /** Fecha fija con huso de Chihuahua, para que servidor y navegador coincidan. */
  fecha: string;
  canal: "web" | "whatsapp" | "mostrador";
  estado: "nuevo" | "surtiendo" | "ruta" | "entregado" | "cancelado";
  pago: "tarjeta" | "spei" | "efectivo";
  pagado: boolean;
  entrega: "domicilio" | "sucursal";
  franja: string;
  factura: boolean;
  envio: number;
  items: Array<[sku: string, qty: number]>;
};

export const PEDIDOS_SEMILLA: SemillaPedido[] = [
  {
    id: "A-4811", clienteId: "c-01", fecha: "2026-08-22T09:12:00-06:00", canal: "web", estado: "nuevo",
    pago: "tarjeta", pagado: true, entrega: "domicilio", franja: "Hoy, 14:00 – 19:00", factura: true, envio: 0,
    items: [["CLO-20", 8], ["FAC-NAT-20", 2], ["ESC-DOM-ESP", 4]],
  },
  {
    id: "A-4810", clienteId: "c-02", fecha: "2026-08-22T08:41:00-06:00", canal: "web", estado: "nuevo",
    pago: "spei", pagado: false, entrega: "domicilio", franja: "Hoy, 14:00 – 19:00", factura: true, envio: 120,
    items: [["ROP-20", 3], ["SUA-20", 2], ["CLO-04", 6]],
  },
  {
    id: "A-4809", clienteId: "c-03", fecha: "2026-08-22T08:05:00-06:00", canal: "whatsapp", estado: "surtiendo",
    pago: "spei", pagado: true, entrega: "domicilio", franja: "Hoy, 14:00 – 19:00", factura: true, envio: 0,
    items: [["PIN-20", 6], ["CLO-20", 10], ["PAP-JUM-6", 8], ["TRA-ALG-IND", 12]],
  },
  {
    id: "A-4808", clienteId: "c-06", fecha: "2026-08-22T07:52:00-06:00", canal: "web", estado: "surtiendo",
    pago: "efectivo", pagado: false, entrega: "sucursal", franja: "Hoy, 9:00 – 14:00", factura: false, envio: 0,
    items: [["ARO-01", 4], ["VID-01", 3], ["JAB-MAN-04", 1]],
  },
  {
    id: "A-4807", clienteId: "c-07", fecha: "2026-08-21T17:30:00-06:00", canal: "mostrador", estado: "ruta",
    pago: "efectivo", pagado: false, entrega: "domicilio", franja: "Hoy, 9:00 – 14:00", factura: false, envio: 120,
    items: [["MON-BRI-20", 1], ["MON-VIN-04", 2], ["COM-CER-04", 2], ["ESC-CEP-AUT", 3]],
  },
  {
    id: "A-4806", clienteId: "c-05", fecha: "2026-08-21T16:14:00-06:00", canal: "web", estado: "ruta",
    pago: "tarjeta", pagado: true, entrega: "domicilio", franja: "Hoy, 9:00 – 14:00", factura: true, envio: 0,
    items: [["FAC-AMA-20", 2], ["SAL-20", 2], ["CLO-20", 4], ["TRA-MIC-TRA", 6]],
  },
  {
    id: "A-4805", clienteId: "c-08", fecha: "2026-08-21T12:47:00-06:00", canal: "mostrador", estado: "entregado",
    pago: "efectivo", pagado: true, entrega: "sucursal", franja: "Ayer, 9:00 – 14:00", factura: false, envio: 0,
    items: [["CLO-01", 48], ["PIN-01", 36], ["FAN-01", 24], ["DTP-FOC-1", 30]],
  },
  {
    id: "A-4804", clienteId: "c-04", fecha: "2026-08-21T10:22:00-06:00", canal: "whatsapp", estado: "entregado",
    pago: "spei", pagado: true, entrega: "domicilio", franja: "Ayer, 14:00 – 19:00", factura: true, envio: 0,
    items: [["ALC-20", 2], ["SAN-VIR-04", 6], ["PAP-JUN-12", 10], ["PAP-TRB-6", 8], ["SUA-20", 3]],
  },
  {
    id: "A-4803", clienteId: "c-01", fecha: "2026-08-20T15:38:00-06:00", canal: "web", estado: "entregado",
    pago: "tarjeta", pagado: true, entrega: "domicilio", franja: "20 ago, 14:00 – 19:00", factura: true, envio: 0,
    items: [["NOR-20", 3], ["FAC-ROJ-20", 2], ["SOS-04", 3], ["MUR-20", 1]],
  },
  {
    id: "A-4802", clienteId: "c-03", fecha: "2026-08-20T11:05:00-06:00", canal: "web", estado: "entregado",
    pago: "spei", pagado: true, entrega: "domicilio", franja: "20 ago, 9:00 – 14:00", factura: true, envio: 0,
    items: [["MAG-20", 1], ["TRA-HIL-IND", 10], ["REC-LAM-IND", 6], ["ESC-IND-ESP", 6]],
  },
  {
    id: "A-4801", clienteId: "c-05", fecha: "2026-08-20T09:18:00-06:00", canal: "web", estado: "cancelado",
    pago: "efectivo", pagado: false, entrega: "domicilio", franja: "20 ago, 9:00 – 14:00", factura: false, envio: 120,
    items: [["SAL-04", 2], ["VID-04", 1]],
  },
  {
    id: "A-4800", clienteId: "c-02", fecha: "2026-08-19T16:52:00-06:00", canal: "web", estado: "entregado",
    pago: "tarjeta", pagado: true, entrega: "domicilio", franja: "19 ago, 14:00 – 19:00", factura: true, envio: 0,
    items: [["ROP-20", 4], ["SUA-20", 3], ["DTP-ARC-9", 4]],
  },
];

/** Los SKUs de la semilla tienen que existir en el catálogo: si no, se ignoran. */
export function itemsValidos(items: SemillaPedido["items"]) {
  return items.filter(([sku, qty]) => qty > 0 && BY_SKU.has(sku));
}
