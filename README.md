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
7. **Mis pedidos** — historial del teléfono con el que entraste (se pierde al recargar).

## Back office — `/admin`

Panel interno de la empresa. Abierto sin contraseña a propósito, para que
cualquiera pueda probarlo; **en producción va detrás de login**.

- **Resumen** — pedidos y venta del día, ticket promedio, pendientes por surtir,
  cobros sin confirmar, alertas de inventario y los productos que más dejan.
- **Pedidos** — tabla filtrable por estado, pago y texto. Al abrir uno se ve el
  detalle completo y se mueve de estado: nuevo → surtiendo → en ruta → entregado,
  además de confirmar el pago o cancelar.
- **Clientes** — cuentas con giro, zona, crédito, cuánto han comprado, ticket
  promedio, qué producto repiten y su historial de pedidos.
- **Inventario** — las 109 presentaciones con existencia, precio sin y con IVA y
  precio por litro. Ordena primero lo agotado y lo que está bajo el mínimo. La
  existencia se edita ahí mismo (clic en el número, o los botones + y −) y **la
  tienda lo respeta al instante**: si dejas algo en cero, deja de poder venderse.

Los pedidos que hagas en la tienda entran al back office como pedidos nuevos y
descuentan existencia, igual que en la operación real.

## Datos

`src/lib/catalog.ts` tiene el catálogo transcrito del PDF del cliente.
Todos los precios son **sin IVA** (el catálogo dice *"Precios mas IVA"*); el IVA
al 16 % se calcula en el carrito.

Lo que **no** viene del catálogo y está simulado o pendiente:

- **Existencias**: el catálogo no trae inventario. Los números son de demo, con
  algunos SKUs a propósito en bajo stock y uno agotado para ver esos estados.
- **Envío**: $120 y gratis desde $2,500 — reglas de ejemplo, hay que confirmarlas.
- **Clientes y pedidos del back office**: los 8 clientes y los 12 pedidos de
  arranque son inventados. Los SKUs, presentaciones y precios que llevan sí son
  del catálogo real.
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
    pedidos/page.tsx             historial del cliente
    admin/                       back office: resumen, pedidos, clientes, inventario
  components/                    header, carrito, checkout, animación de éxito…
  lib/
    catalog.ts                   catálogo real (fuente: PDF del cliente)
    admin-data.ts                clientes y pedidos de ejemplo del back office
    store.tsx                    estado en memoria (carrito, sesión, pedidos, existencias)
```
