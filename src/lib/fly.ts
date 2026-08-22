/** Manda un puntito rojo del botón al carrito. Puro DOM, sin estado de React. */
export function flyToCart(from: HTMLElement | null) {
  if (typeof window === "undefined" || !from) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = document.getElementById("cart-anchor");
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const dot = document.createElement("div");
  dot.className = "aba-fly";
  dot.style.position = "fixed";
  dot.style.left = `${a.left + a.width / 2 - 11}px`;
  dot.style.top = `${a.top + a.height / 2 - 11}px`;
  dot.style.width = "22px";
  dot.style.height = "22px";
  dot.style.borderRadius = "999px";
  dot.style.background = "#E01B22";
  dot.style.zIndex = "60";
  dot.style.pointerEvents = "none";
  dot.style.setProperty("--fly-x", `${b.left + b.width / 2 - (a.left + a.width / 2)}px`);
  dot.style.setProperty("--fly-y", `${b.top + b.height / 2 - (a.top + a.height / 2)}px`);
  document.body.appendChild(dot);
  window.setTimeout(() => dot.remove(), 780);
}
