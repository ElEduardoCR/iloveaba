import { notFound } from "next/navigation";
import { BY_SLUG, PRODUCTS } from "@/lib/catalog";
import ProductoView from "./ProductoView";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = BY_SLUG.get(slug);
  return { title: product ? `${product.name} — I ♥ ABA` : "Producto — I ♥ ABA" };
}

export default async function ProductoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = BY_SLUG.get(slug);
  if (!product) notFound();

  const relacionados = PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 4);

  return <ProductoView product={product} relacionados={relacionados} />;
}
