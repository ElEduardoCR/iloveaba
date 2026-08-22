export const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
});

export function money(n: number): string {
  return mxn.format(n);
}

/** Precio por litro: dos decimales, con sufijo. */
export function perLiter(n: number): string {
  return `${mxn.format(n)} / L`;
}

export function pct(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

/** Fechas siempre en el huso de Chihuahua: así el servidor y el navegador
 *  imprimen exactamente lo mismo y no hay desajuste de hidratación. */
const TZ = "America/Chihuahua";

export const fechaHora = (d: Date) =>
  new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: TZ }).format(d);

export const fechaCorta = (d: Date) =>
  new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", timeZone: TZ }).format(d);

export const soloHora = (d: Date) =>
  new Intl.DateTimeFormat("es-MX", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(d);

/** Compacto para tarjetas de resumen: $34,182 */
export const moneyCorto = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);
