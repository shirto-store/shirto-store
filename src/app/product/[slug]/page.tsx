import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProducts, getProductBySlug } from "@/db/queries";
import ProductDetail from "@/components/product/product-detail";
import ProductCard from "@/components/product-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product ? { title: `${product.name} — Shirto Store`, description: product.description || `اكتشف ${product.name} من Shirto Store.` } : { title: "المنتج غير موجود — Shirto Store" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const catalog = await getAllProducts();
  const related = catalog.filter((item) => item.slug !== product.slug && item.stock > 0 && item.category === product.category).slice(0,4);
  return <><ProductDetail product={product}/>{related.length>0&&<section className="shirto-container pb-20"><div className="flex items-end justify-between mb-7"><div><p className="text-[10px] uppercase tracking-[.2em] text-accent font-extrabold mb-2">YOU MAY ALSO LIKE</p><h2 className="serif-display text-3xl font-extrabold">قد يعجبك أيضًا</h2></div><Link href="/shop" className="text-xs font-bold underline underline-offset-4">عرض الكل</Link></div><div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8">{related.map((item,index)=><ProductCard key={item.slug} product={item} index={index}/>)}</div></section>}</>;
}
