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
