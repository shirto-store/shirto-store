import type { Metadata } from "next";
import { getAllProducts } from "@/db/queries";
import ShopBrowser from "@/components/shop-browser";

export const metadata: Metadata = {
  title: "المتجر — Shirto Store",
  description: "اكتشف تشكيلات Shirto Store، اختار موديلك وأضف مقاسك المفضل إلى حقيبة التسوق.",
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const all = await getAllProducts();
  const products = all.filter((item) => item.stock > 0);
  const category = typeof params.category === "string" ? params.category : "all";
  const query = typeof params.q === "string" ? params.q : "";
  const sort = typeof params.sort === "string" ? params.sort : "newest";
  return <section className="shirto-container pt-10 sm:pt-16 pb-20">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-10">
      <div><div className="text-[10px] text-muted mb-4"><a href="/">الرئيسية</a><span className="mx-2">/</span><span className="text-ink">المتجر</span></div><p className="text-[10px] uppercase tracking-[.22em] text-accent font-extrabold mb-2">THE COLLECTION</p><h1 className="serif-display font-extrabold text-4xl sm:text-6xl">كل الموديلات</h1><p className="mt-3 text-sm text-muted">قطع مختارة لتناسب كل يوم وكل أسلوب.</p></div>
      <div className="md:text-left"><span className="text-[10px] tracking-[.18em] text-muted uppercase">SHIRTO STORE</span></div>
    </div>
    <ShopBrowser products={products} initialCategory={category} initialQuery={query} initialSort={sort}/>
  </section>;
}
