# Tienda I ♥ ABA — prototipo funcional

Mockup navegable de la tienda en línea de **I ♥ ABA** (productos de limpieza),
armado sobre el catálogo real de precios especiales.

- **Next.js 16** (App Router) · **React 19** · **TypeScript** · **Tailwind CSS v4**
- Sin base de datos y sin backend: **todo el estado vive en memoria**.
  Carrito, sesión y pedidos **se borran al recargar la página**, tal como se pidió
  para que cada prueba empiece limpia.
- Ningún pago se procesa. Ningún SMS se envía de verdad.

## Cómo correrlo

```bash
npm install
npm run dev
```

Abre http://localhost:3000

## Qué se puede probar

1. **Buscar y filtrar** — 61 productos, 11 categorías, filtro por presentación
   (botella 1 L, garrafa 4 L, cubeta 20 L, pieza/paquete) y orden por *menor
   precio por litro*.
2. **Ficha de producto** — cambia la presentación y mira cómo se mueve el precio
   por litro y el porcentaje de ahorro. Tabla con precio sin IVA, con IVA y por litro.
3. **Carrito** — agregar, cambiar cantidades, quitar, barra de progreso hacia el
   envío gratis, subtotal + IVA.
4. **Acceso por SMS** — teléfono a 10 dígitos → código de 6 dígitos. En modo demo
   el código aparece en pantalla; no sale ningún mensaje.
5. **Checkout** — entrega a domicilio o recoger, horario, forma de pago y factura.
6. **Confirmación estilo Mercado Libre** — al confirmar, un círculo verde nace en
   el punto exacto del clic e inunda la pantalla, con palomita, folio y total.
7. **Mis pedidos** — historial de la sesión (se pierde al recargar).

## Datos

`src/lib/catalog.ts` tiene el catálogo transcrito del PDF del cliente.
Todos los precios son **sin IVA** (el catálogo dice *"Precios mas IVA"*); el IVA
al 16 % se calcula en el carrito.

Lo que **no** viene del catálogo y está simulado o pendiente:

- **Existencias**: el catálogo no trae inventario. Los números son de demo, con
  algunos SKUs a propósito en bajo stock y uno agotado para ver esos estados.
- **Envío**: $120 y gratis desde $2,500 — reglas de ejemplo, hay que confirmarlas.
- **Horarios de entrega**, dirección de sucursal y datos fiscales aparecen entre
  corchetes (`[HORA]`, `[DIRECCIÓN DE SUCURSAL]`, `[RFC]`…).
- Las **ilustraciones** de producto son vectores propios que hacen de foto;
  se sustituyen por fotos reales de los envases.

## Estructura

```
src/
  app/
    page.tsx                     inicio
    catalogo/page.tsx            catálogo con filtros
    producto/[slug]/             ficha de producto
    pedidos/page.tsx             historial de la sesión
  components/                    header, carrito, checkout, animación de éxito…
  lib/
    catalog.ts                   catálogo real (fuente: PDF del cliente)
    store.tsx                    estado en memoria (carrito, sesión, pedidos)
```
