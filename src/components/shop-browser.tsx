"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/products-data";
import { CATEGORIES, getCategoryLabel } from "@/lib/constants";
import { SearchIcon } from "./brand-icons";
import ProductCard from "./product-card";

export default function ShopBrowser({
  products,
  initialQuery = "",
  initialCategory = "all",
  initialSort = "newest",
}: {
  products: Product[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);

  const counts = useMemo(() => {
    const values = new Map<string, number>();
    for (const item of products) values.set(item.category, (values.get(item.category) || 0) + 1);
    return values;
  }, [products]);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("ar");
    let values = products.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (!needle) return true;
      return [product.name, product.description, product.category, ...product.colors.map((color) => color.name)].join(" ").toLocaleLowerCase("ar").includes(needle);
    });
    if (sort === "price-asc") values = [...values].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") values = [...values].sort((a, b) => b.price - a.price);
    else if (sort === "popular") values = [...values].sort((a, b) => b.soldCount - a.soldCount);
    else values = [...values].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return values;
  }, [products, query, category, sort]);

  const clearFilters = () => { setCategory("all"); setQuery(""); setSort("newest"); };

  return (
    <div>
      <div className="bg-white border border-ink/10 p-3 sm:p-4 flex flex-col lg:flex-row gap-3 lg:items-center mb-7">
        <div className="relative flex-1">
          <SearchIcon className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"/>
          <input aria-label="ابحث عن موديل" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن موديل، لون أو تصنيف" className="input-clean pr-10 border-0 bg-paper"/>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted font-bold whitespace-nowrap">ترتيب حسب</span>
          <select aria-label="ترتيب المنتجات" value={sort} onChange={(event) => setSort(event.target.value)} className="h-11 flex-1 bg-paper border-0 px-3 text-xs font-bold focus:outline-none"><option value="newest">الأحدث</option><option value="popular">الأكثر طلبًا</option><option value="price-asc">السعر: الأقل أولًا</option><option value="price-desc">السعر: الأعلى أولًا</option></select>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
        <button type="button" onClick={() => setCategory("all")} className={`shrink-0 px-4 py-2 text-xs font-extrabold rounded-full border transition-colors ${category === "all" ? "bg-ink text-white border-ink" : "border-ink/15 hover:border-ink"}`}>كل الموديلات <span className="mr-1 opacity-60">{products.length}</span></button>
        {CATEGORIES.filter((item) => counts.has(item.key)).map((item) => <button key={item.key} type="button" onClick={() => setCategory(item.key)} className={`shrink-0 px-4 py-2 text-xs font-extrabold rounded-full border transition-colors ${category === item.key ? "bg-ink text-white border-ink" : "border-ink/15 hover:border-ink"}`}>{item.label} <span className="mr-1 opacity-60">{counts.get(item.key)}</span></button>)}
      </div>

      <div className="flex items-center justify-between text-xs text-muted mb-5"><span>عرض {visible.length} {visible.length === 1 ? "موديل" : "موديل"}</span>{(query || category !== "all") && <button type="button" onClick={clearFilters} className="underline underline-offset-4 hover:text-ink">مسح الفلاتر</button>}</div>

      {visible.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-12">{visible.map((product, index) => <ProductCard key={product.slug} product={product} index={index}/>)}</div>
      ) : (
        <div className="py-16 sm:py-24 text-center border-y border-ink/10">
          <div className="w-16 h-16 mx-auto rounded-full border border-ink/15 flex items-center justify-center text-muted mb-6"><SearchIcon className="w-6 h-6"/></div>
          {products.length === 0 ? <><p className="text-[10px] uppercase tracking-[.25em] text-accent font-extrabold mb-3">SHIRTO COLLECTION</p><h2 className="serif-display font-extrabold text-3xl sm:text-4xl mb-3">التشكيلة بتتجهّز</h2><p className="text-sm text-muted max-w-md mx-auto leading-7">المتجر يستعد لاستقبال الموديلات الجديدة. تابعنا قريبًا لاكتشاف تشكيلتنا الأولى.</p><Link href="/admin" className="inline-block mt-7 text-xs font-bold underline underline-offset-4 text-muted hover:text-ink">صاحب المتجر؟ أضف أول موديل من لوحة التحكم</Link></> : <><h2 className="serif-display font-extrabold text-2xl mb-2">ما لقيناش اللي بتدور عليه</h2><p className="text-sm text-muted">جرّب تغيّر كلمة البحث أو تختار تصنيف تاني.</p><button type="button" onClick={clearFilters} className="mt-5 text-xs font-bold underline underline-offset-4">مسح الفلاتر</button></>}
        </div>
      )}
    </div>
  );
}
