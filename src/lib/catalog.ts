/**
 * Catálogo real de I ♥ ABA.
 * Fuente: "CATALOGO ABA LIMPIEZA precios especiales.pdf" (10 páginas).
 * Todos los precios están EN PESOS Y SIN IVA, tal como vienen en el catálogo
 * ("*Precios mas IVA*"). El IVA se calcula en el carrito.
 */

export const IVA = 0.16;

export type CategoryId =
  | "quimicos"
  | "desengrasantes"
  | "higiene"
  | "lavanderia"
  | "cocina"
  | "automotriz"
  | "papel"
  | "escobas"
  | "trapeadores"
  | "recogedores"
  | "detergentes";

export type ArtKey =
  | "cubeta"
  | "garrafa"
  | "botella"
  | "escoba"
  | "trapeador"
  | "recogedor"
  | "papel"
  | "detergente"
  | "cepillo";

export type Variant = {
  sku: string;
  /** Etiqueta larga: "Cubeta 20 L" */
  label: string;
  /** Etiqueta corta para chips: "20 L" */
  short: string;
  /** Litros, sólo para químicos: habilita el precio por litro */
  liters?: number;
  /** Precio de lista SIN IVA */
  price: number;
  art: ArtKey;
  stock: number;
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  category: CategoryId;
  /** Texto que va impreso en la etiqueta del dibujo */
  labelText: string;
  variants: Variant[];
  featured?: boolean;
};

export type Category = {
  id: CategoryId;
  name: string;
  blurb: string;
};

export const CATEGORIES: Category[] = [
  { id: "quimicos", name: "Químicos y desinfectantes", blurb: "Cloro, pino, multiusos, sarricida" },
  { id: "desengrasantes", name: "Desengrasantes", blurb: "Fácil, Del Norte, detergentes industriales" },
  { id: "higiene", name: "Higiene y sanitizantes", blurb: "Alcogel, virucida, jabón de manos" },
  { id: "lavanderia", name: "Lavandería", blurb: "Suavetela, Ropafina" },
  { id: "cocina", name: "Cocina y trastes", blurb: "Salvax lavatrastes" },
  { id: "automotriz", name: "Cuidado automotriz", blurb: "Monster, compuestos y ceras" },
  { id: "papel", name: "Papeles institucionales", blurb: "Higiénico jumbo, junior y toalla" },
  { id: "escobas", name: "Escobas y cepillos", blurb: "Espiga, plástico, Venecia" },
  { id: "trapeadores", name: "Trapeadores", blurb: "Algodón, hilo y microfibra" },
  { id: "recogedores", name: "Recogedores", blurb: "Lámina y plástico" },
  { id: "detergentes", name: "Detergentes en polvo", blurb: "Arcoíris, Roma, Foca, Blanca Nieves" },
];

/** Existencias SIMULADAS: el catálogo del cliente no trae inventario. */
const STOCK_OVERRIDE: Record<string, number> = {
  "SAN-VIR-20": 0,
  "AGU-DES-20": 3,
  "MON-VIN-20": 6,
  "DET-ACI-20": 8,
  "ESC-INF": 0,
  "TRA-HIL-CUR": 5,
};

function demoStock(sku: string): number {
  if (sku in STOCK_OVERRIDE) return STOCK_OVERRIDE[sku];
  let h = 0;
  for (let i = 0; i < sku.length; i++) h = (h * 31 + sku.charCodeAt(i)) >>> 0;
  return 14 + (h % 190);
}

type LiquidInput = {
  slug: string;
  name: string;
  tagline: string;
  category: CategoryId;
  labelText: string;
  code: string;
  /** [20 L, 4 L, 1 L] — null cuando el catálogo marca "-----" */
  p: [number | null, number | null, number | null];
  featured?: boolean;
};

function liquid(i: LiquidInput): Product {
  const specs: Array<{ label: string; short: string; liters: number; art: ArtKey; suffix: string }> = [
    { label: "Cubeta 20 L", short: "20 L", liters: 20, art: "cubeta", suffix: "20" },
    { label: "Garrafa 4 L", short: "4 L", liters: 4, art: "garrafa", suffix: "04" },
    { label: "Botella 1 L", short: "1 L", liters: 1, art: "botella", suffix: "01" },
  ];
  const variants: Variant[] = [];
  specs.forEach((s, idx) => {
    const price = i.p[idx];
    if (price == null) return;
    const sku = `${i.code}-${s.suffix}`;
    variants.push({ sku, label: s.label, short: s.short, liters: s.liters, price, art: s.art, stock: demoStock(sku) });
  });
  return {
    slug: i.slug,
    name: i.name,
    tagline: i.tagline,
    category: i.category,
    labelText: i.labelText,
    variants,
    featured: i.featured,
  };
}

type ItemInput = {
  slug: string;
  name: string;
  tagline: string;
  category: CategoryId;
  labelText: string;
  sku: string;
  unit: string;
  unitShort: string;
  price: number;
  art: ArtKey;
  featured?: boolean;
};

function item(i: ItemInput): Product {
  return {
    slug: i.slug,
    name: i.name,
    tagline: i.tagline,
    category: i.category,
    labelText: i.labelText,
    featured: i.featured,
    variants: [
      { sku: i.sku, label: i.unit, short: i.unitShort, price: i.price, art: i.art, stock: demoStock(i.sku) },
    ],
  };
}

export const PRODUCTS: Product[] = [
  // ───────── QUÍMICOS (catálogo pág. 1–3) ─────────
  liquid({ slug: "cloro", name: "Cloro", tagline: "Blanqueador y desinfectante para pisos, baños y superficies.", category: "quimicos", labelText: "CLORO", code: "CLO", p: [99, 38, 10], featured: true }),
  liquid({ slug: "pino", name: "Pino", tagline: "Multilimpiador desinfectante con aroma a pino.", category: "quimicos", labelText: "PINO", code: "PIN", p: [159, 48, 15], featured: true }),
  liquid({ slug: "cloro-plus-gel", name: "Cloro Plus (Gel)", tagline: "Cloro en gel: se adhiere más tiempo a la superficie.", category: "quimicos", labelText: "CLORO PLUS", code: "CLP", p: [495, 145, 49] }),
  liquid({ slug: "fantastico-multiusos", name: "Fantástico Multiusos", tagline: "Desinfectante todo en uno para limpieza completa.", category: "quimicos", labelText: "FANTÁSTICO", code: "FAN", p: [159, 49, 15], featured: true }),
  liquid({ slug: "aromatizante", name: "Aromatizante", tagline: "Aroma concentrado para pisos y ambientes.", category: "quimicos", labelText: "AROMA", code: "ARO", p: [295, 89, 30] }),
  liquid({ slug: "limpiavidrios", name: "Limpiavidrios", tagline: "Fórmula original: cristales sin marcas ni residuo.", category: "quimicos", labelText: "VIDRIOS", code: "VID", p: [195, 89, 25] }),
  liquid({ slug: "sarricida", name: "Sarricida", tagline: "Elimina sarro y óxido, cuida superficies metálicas.", category: "quimicos", labelText: "SARRICIDA", code: "SAR", p: [890, 195, 69] }),
  liquid({ slug: "acido-muriatico", name: "Ácido Muriático", tagline: "Ácido clorhídrico para limpieza pesada de baños y pisos.", category: "quimicos", labelText: "MURIÁTICO", code: "MUR", p: [245, 45, 25] }),
  liquid({ slug: "hipoclorito", name: "Hipoclorito", tagline: "Hipoclorito de sodio a granel, sólo en cubeta.", category: "quimicos", labelText: "HIPOCLORITO", code: "HIP", p: [269, null, null] }),
  liquid({ slug: "sosa-liquida", name: "Sosa Líquida", tagline: "Destapa caños y desengrasa a fondo.", category: "quimicos", labelText: "SOSA", code: "SOS", p: [990, 249, 69] }),
  liquid({ slug: "vinagre", name: "Vinagre", tagline: "Vinagre de limpieza para cocina y superficies.", category: "quimicos", labelText: "VINAGRE", code: "VIN", p: [245, 69, null] }),
  liquid({ slug: "agua-destilada", name: "Agua Destilada, Bi y Tri", tagline: "Agua destilada, bidestilada y tridestilada.", category: "quimicos", labelText: "DESTILADA", code: "AGU-DES", p: [495, null, null] }),
  liquid({ slug: "magic-mop", name: "Magic Mop Aceite para Pisos", tagline: "Aceite curamechudos para trapos, pisos y muebles.", category: "quimicos", labelText: "MAGIC MOP", code: "MAG", p: [990, 229, 69] }),

  // ───────── DESENGRASANTES ─────────
  liquid({ slug: "facil-desengrasante-natural", name: "Fácil Desengrasante Natural", tagline: "Uso industrial, no tóxico, sin olor, multi superficies.", category: "desengrasantes", labelText: "FÁCIL NATURAL", code: "FAC-NAT", p: [480, 180, 80], featured: true }),
  liquid({ slug: "facil-desengrasante-rojo", name: "Fácil Desengrasante Rojo", tagline: "Grasa pesada de cocina y taller.", category: "desengrasantes", labelText: "FÁCIL ROJO", code: "FAC-ROJ", p: [580, 180, 89] }),
  liquid({ slug: "facil-desengrasante-amarillo", name: "Fácil Desengrasante Amarillo", tagline: "El más concentrado de la línea Fácil.", category: "desengrasantes", labelText: "FÁCIL AMARILLO", code: "FAC-AMA", p: [680, 230, 99] }),
  liquid({ slug: "desengrasante-del-norte", name: 'Desengrasante "Del Norte" Económico', tagline: "Rendidor para limpieza diaria de piso y equipo.", category: "desengrasantes", labelText: "DEL NORTE", code: "NOR", p: [249, 99, null] }),
  liquid({ slug: "detergente-alcalino", name: "Detergente Alcalino", tagline: "Detergente industrial alcalino, sólo en cubeta.", category: "desengrasantes", labelText: "ALCALINO", code: "DET-ALC", p: [490, null, null] }),
  liquid({ slug: "detergente-acido", name: "Detergente Ácido", tagline: "Detergente industrial ácido, sólo en cubeta.", category: "desengrasantes", labelText: "ÁCIDO", code: "DET-ACI", p: [490, null, null] }),

  // ───────── HIGIENE Y SANITIZANTES ─────────
  liquid({ slug: "alcogel", name: "Alcogel", tagline: "Gel antibacterial a base de alcohol.", category: "higiene", labelText: "ALCOGEL", code: "ALC", p: [990, 299, 99] }),
  liquid({ slug: "sanitizante-virucida-sqa", name: "Sanitizante Virucida SQA", tagline: "Amonio cuaternario de quinta generación.", category: "higiene", labelText: "VIRUCIDA", code: "SAN-VIR", p: [675, 249, 99] }),
  liquid({ slug: "jabon-liquido-manos", name: "Jabón Líquido para Manos", tagline: "Jabón de manos para dispensador institucional.", category: "higiene", labelText: "JABÓN MANOS", code: "JAB-MAN", p: [295, 89, 59] }),

  // ───────── LAVANDERÍA ─────────
  liquid({ slug: "suavetela", name: "Suavetela", tagline: "Suavizante de telas, aroma flor de lavanda.", category: "lavanderia", labelText: "SUAVETELA", code: "SUA", p: [199, 65, 28] }),
  liquid({ slug: "ropafina", name: "Ropafina Jabón para Ropa Líquido", tagline: "Detergente líquido para ropa, alto rendimiento.", category: "lavanderia", labelText: "ROPAFINA", code: "ROP", p: [295, 95, 38], featured: true }),

  // ───────── COCINA ─────────
  liquid({ slug: "salvax-lavatrastes", name: "Salvax Lavatrastes", tagline: "Aroma limón: destruye la grasa y deja los trastes limpios.", category: "cocina", labelText: "SALVAX", code: "SAL", p: [475, 115, 35], featured: true }),

  // ───────── AUTOMOTRIZ ─────────
  liquid({ slug: "monster-brillo", name: "Monster Brillo", tagline: "Abrillantador de llantas con brillo duradero.", category: "automotriz", labelText: "MONSTER BRILLO", code: "MON-BRI", p: [690, 195, 69] }),
  liquid({ slug: "monster-protector-vinil", name: "Monster Protector Vinil", tagline: "Protege vinil y plásticos contra la decoloración.", category: "automotriz", labelText: "PROTECTOR VINIL", code: "MON-VIN", p: [1290, 295, 89] }),
  liquid({ slug: "compuesto-le", name: "Compuesto L.E.", tagline: "Compuesto pulidor de corte ligero para pintura.", category: "automotriz", labelText: "COMPUESTO L.E.", code: "COM-LE", p: [480, 169, 59] }),
  liquid({ slug: "compuesto-cera-sc", name: "Compuesto con Cera S.C.", tagline: "Pulido y cera en un solo paso.", category: "automotriz", labelText: "COMPUESTO CERA", code: "COM-CER", p: [580, 189, 69] }),

  // ───────── PAPELES INSTITUCIONALES (pág. 4) ─────────
  item({ slug: "papel-junior-12", name: "Papel higiénico Junior", tagline: "Rollo institucional Junior.", category: "papel", labelText: "JUNIOR", sku: "PAP-JUN-12", unit: "Paquete c/12 rollos", unitShort: "c/12", price: 395, art: "papel" }),
  item({ slug: "papel-jumbo-6", name: "Papel higiénico Jumbo", tagline: "Rollo institucional Jumbo.", category: "papel", labelText: "JUMBO", sku: "PAP-JUM-6", unit: "Paquete c/6 rollos", unitShort: "c/6", price: 395, art: "papel", featured: true }),
  item({ slug: "toalla-rollo-blanca", name: "Toalla en rollo blanca", tagline: "Toalla para dispensador, color blanco.", category: "papel", labelText: "TOALLA BLANCA", sku: "PAP-TRB-6", unit: "Paquete c/6 rollos", unitShort: "c/6", price: 395, art: "papel" }),
  item({ slug: "toalla-rollo-cafe", name: "Toalla en rollo café", tagline: "Toalla para dispensador, color café.", category: "papel", labelText: "TOALLA CAFÉ", sku: "PAP-TRC-6", unit: "Paquete c/6 rollos", unitShort: "c/6", price: 299, art: "papel" }),
  item({ slug: "toalla-interdoblada", name: "Toalla interdoblada café/blanca", tagline: "Toalla interdoblada, presentación en caja.", category: "papel", labelText: "INTERDOBLADA", sku: "PAP-INT-CJ", unit: "Caja", unitShort: "Caja", price: 475, art: "papel" }),

  // ───────── RECOGEDORES (pág. 5) ─────────
  item({ slug: "recogedor-lamina-domestico", name: "Recogedor de lámina doméstico", tagline: "Lámina para uso en casa.", category: "recogedores", labelText: "LÁMINA", sku: "REC-LAM-DOM", unit: "Pieza", unitShort: "Pieza", price: 59, art: "recogedor" }),
  item({ slug: "recogedor-lamina-industrial", name: "Recogedor de lámina industrial", tagline: "Lámina reforzada para uso rudo.", category: "recogedores", labelText: "LÁMINA IND", sku: "REC-LAM-IND", unit: "Pieza", unitShort: "Pieza", price: 89, art: "recogedor" }),
  item({ slug: "recogedor-lamina-mega", name: "Recogedor de lámina mega", tagline: "El más grande de la línea.", category: "recogedores", labelText: "LÁMINA MEGA", sku: "REC-LAM-MEG", unit: "Pieza", unitShort: "Pieza", price: 129, art: "recogedor" }),
  item({ slug: "recogedor-plastico-economico", name: "Recogedor de plástico económico", tagline: "Plástico ligero, precio de entrada.", category: "recogedores", labelText: "PLÁSTICO", sku: "REC-PLA-ECO", unit: "Pieza", unitShort: "Pieza", price: 35, art: "recogedor" }),
  item({ slug: "recogedor-plastico-infantil", name: "Recogedor de plástico infantil", tagline: "Medida chica.", category: "recogedores", labelText: "INFANTIL", sku: "REC-PLA-INF", unit: "Pieza", unitShort: "Pieza", price: 25, art: "recogedor" }),

  // ───────── ESCOBAS (pág. 6) ─────────
  item({ slug: "escoba-domestica-espiga", name: "Escoba doméstica de espiga", tagline: "Espiga natural para uso en casa.", category: "escobas", labelText: "ESPIGA", sku: "ESC-DOM-ESP", unit: "Pieza", unitShort: "Pieza", price: 89, art: "escoba", featured: true }),
  item({ slug: "escoba-industrial-espiga", name: "Escoba industrial de espiga", tagline: "Espiga reforzada, cabeza ancha.", category: "escobas", labelText: "ESPIGA IND", sku: "ESC-IND-ESP", unit: "Pieza", unitShort: "Pieza", price: 129, art: "escoba" }),
  item({ slug: "escoba-plastico-abanico", name: "Escoba de plástico abanico", tagline: "Cerda de abanico para patio y banqueta.", category: "escobas", labelText: "ABANICO", sku: "ESC-PLA-ABA", unit: "Pieza", unitShort: "Pieza", price: 48, art: "escoba" }),
  item({ slug: "escoba-plastico-tipo-cepillo", name: "Escoba de plástico tipo cepillo", tagline: "Cerda corta, barrido fino.", category: "escobas", labelText: "CEPILLO", sku: "ESC-PLA-CEP", unit: "Pieza", unitShort: "Pieza", price: 38, art: "escoba" }),
  item({ slug: "escoba-suave-venecia", name: "Escoba suave Venecia", tagline: "Cerda suave para interiores y piso liso.", category: "escobas", labelText: "VENECIA", sku: "ESC-SUA-VEN", unit: "Pieza", unitShort: "Pieza", price: 95, art: "escoba" }),
  item({ slug: "escoba-plastico-infantil", name: "Escoba de plástico infantil", tagline: "Medida chica.", category: "escobas", labelText: "INFANTIL", sku: "ESC-INF", unit: "Pieza", unitShort: "Pieza", price: 25, art: "escoba" }),
  item({ slug: "escoba-tipo-cepillo-inclinada", name: "Escoba tipo cepillo inclinada", tagline: "Cabeza inclinada para llegar a esquinas.", category: "escobas", labelText: "INCLINADA", sku: "ESC-CEP-INC", unit: "Pieza", unitShort: "Pieza", price: 89, art: "escoba" }),
  item({ slug: "cepillo-para-auto", name: "Cepillo para auto", tagline: "Cerda suave con mango, no raya la pintura.", category: "escobas", labelText: "AUTO", sku: "ESC-CEP-AUT", unit: "Pieza", unitShort: "Pieza", price: 125, art: "cepillo" }),

  // ───────── TRAPEADORES (pág. 7) ─────────
  item({ slug: "trapeador-algodon-domestico", name: "Trapeador de algodón doméstico", tagline: "Mechudo de algodón para casa.", category: "trapeadores", labelText: "ALGODÓN", sku: "TRA-ALG-DOM", unit: "Pieza", unitShort: "Pieza", price: 49, art: "trapeador", featured: true }),
  item({ slug: "trapeador-algodon-industrial", name: "Trapeador de algodón industrial", tagline: "Más gramaje, aguanta turnos largos.", category: "trapeadores", labelText: "ALGODÓN IND", sku: "TRA-ALG-IND", unit: "Pieza", unitShort: "Pieza", price: 89, art: "trapeador" }),
  item({ slug: "trapeador-algodon-mega", name: "Trapeador de algodón mega", tagline: "El de mayor gramaje de la línea.", category: "trapeadores", labelText: "ALGODÓN MEGA", sku: "TRA-ALG-MEG", unit: "Pieza", unitShort: "Pieza", price: 119, art: "trapeador" }),
  item({ slug: "trapeador-hilo-domestico", name: "Trapeador de hilo doméstico", tagline: "Hilo absorbente para uso en casa.", category: "trapeadores", labelText: "HILO", sku: "TRA-HIL-DOM", unit: "Pieza", unitShort: "Pieza", price: 59, art: "trapeador" }),
  item({ slug: "trapeador-hilo-industrial", name: "Trapeador de hilo industrial", tagline: "Hilo reforzado para superficie grande.", category: "trapeadores", labelText: "HILO IND", sku: "TRA-HIL-IND", unit: "Pieza", unitShort: "Pieza", price: 99, art: "trapeador" }),
  item({ slug: "trapeador-hilo-curado", name: "Trapeador de hilo curado", tagline: "Curado con aceite: levanta polvo en seco.", category: "trapeadores", labelText: "HILO CURADO", sku: "TRA-HIL-CUR", unit: "Pieza", unitShort: "Pieza", price: 199, art: "trapeador" }),
  item({ slug: "trapeador-microfibra-trapo", name: "Trapeador de microfibra trapo", tagline: "Microfibra tipo trapo, seca sin marcas.", category: "trapeadores", labelText: "MICROFIBRA", sku: "TRA-MIC-TRA", unit: "Pieza", unitShort: "Pieza", price: 129, art: "trapeador" }),
  item({ slug: "trapeador-microfibra-seda", name: "Trapeador de microfibra seda", tagline: "Microfibra tipo seda, acabado brillante.", category: "trapeadores", labelText: "MICRO SEDA", sku: "TRA-MIC-SED", unit: "Pieza", unitShort: "Pieza", price: 129, art: "trapeador" }),

  // ───────── DETERGENTES EN POLVO (pág. 8) ─────────
  item({ slug: "arcoiris-9kg", name: "Arcoíris 9 kg", tagline: "Detergente en polvo multiusos.", category: "detergentes", labelText: "ARCOÍRIS", sku: "DTP-ARC-9", unit: "Bolsa 9 kg", unitShort: "9 kg", price: 239, art: "detergente" }),
  item({ slug: "big-solution-9kg", name: "Big Solution 9 kg", tagline: "Detergente en polvo de alto rendimiento.", category: "detergentes", labelText: "BIG SOLUTION", sku: "DTP-BIG-9", unit: "Bolsa 9 kg", unitShort: "9 kg", price: 239, art: "detergente" }),
  item({ slug: "roma-blanca-nieves-10kg", name: "Roma / Blanca Nieves 10 kg", tagline: "Marca comercial en presentación institucional.", category: "detergentes", labelText: "ROMA 10 KG", sku: "DTP-ROM-10", unit: "Bolsa 10 kg", unitShort: "10 kg", price: 399, art: "detergente" }),
  item({ slug: "foca-blanca-nieves-5kg", name: "Foca / Blanca Nieves 5 kg", tagline: "Presentación mediana.", category: "detergentes", labelText: "FOCA 5 KG", sku: "DTP-FOC-5", unit: "Bolsa 5 kg", unitShort: "5 kg", price: 229, art: "detergente" }),
  item({ slug: "foca-blanca-nieves-roma-kg", name: "Foca, Blanca Nieves, Roma 1 kg", tagline: "Presentación de un kilo, para mostrador.", category: "detergentes", labelText: "FOCA 1 KG", sku: "DTP-FOC-1", unit: "Bolsa 1 kg", unitShort: "1 kg", price: 44, art: "detergente" }),
  item({ slug: "arcoiris-kg-eco", name: "Arcoíris 1 kg Eco", tagline: "Presentación económica de un kilo.", category: "detergentes", labelText: "ARCOÍRIS ECO", sku: "DTP-ARC-1", unit: "Bolsa 1 kg", unitShort: "1 kg", price: 28.9, art: "detergente" }),
];

// ───────── Helpers ─────────

export const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));

export const BY_SKU = new Map<string, { product: Product; variant: Variant }>(
  PRODUCTS.flatMap((product) => product.variants.map((variant) => [variant.sku, { product, variant }] as const)),
);

export function categoryOf(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!;
}

/** Precio por litro, sólo si la presentación se mide en litros. */
export function pricePerLiter(v: Variant): number | null {
  return v.liters ? v.price / v.liters : null;
}

/** Cuánto se ahorra por litro contra la presentación más cara del producto. */
export function savingsVsSmallest(product: Product, v: Variant): number | null {
  const ppl = pricePerLiter(v);
  if (ppl == null) return null;
  const all = product.variants.map(pricePerLiter).filter((x): x is number => x != null);
  const worst = Math.max(...all);
  if (worst <= ppl) return null;
  return 1 - ppl / worst;
}

/** La presentación con mejor precio por litro (o la única). */
export function bestVariant(product: Product): Variant {
  const withL = product.variants.filter((v) => v.liters);
  if (withL.length === 0) return product.variants[0];
  return withL.reduce((a, b) => (pricePerLiter(a)! <= pricePerLiter(b)! ? a : b));
}

export function search(query: string, products: Product[] = PRODUCTS): Product[] {
  const q = query
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (!q) return products;
  const terms = q.split(/\s+/);
  return products.filter((p) => {
    const hay = `${p.name} ${p.tagline} ${categoryOf(p.category).name} ${p.variants.map((v) => `${v.sku} ${v.label}`).join(" ")}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return terms.every((t) => hay.includes(t));
  });
}

export const CONTACT = {
  whatsapp: "639 135 1291",
  whatsappHref: "https://wa.me/526391351291",
  vendedor: "Luis Sánchez",
};
