"use client";

import Link from "next/link";
import { useState } from "react";
import { isProductOutOfStock, type Product } from "@/lib/products-data";
import { useShop } from "@/context/shop-context";
import { BagIcon, HeartIcon } from "./brand-icons";
import { getCategoryLabel, formatEGP } from "@/lib/constants";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const [size, setSize] = useState(product.sizes[0] || "");
  const [color, setColor] = useState(product.colors[0]?.name || "");
  const wished = isWishlisted(product.slug);
  const image = product.images[0] || "/images/shirto-editorial-man.jpg";
  const outOfStock = isProductOutOfStock(product);

  return (
    <article className="group min-w-0">
      <div className="relative image-editorial aspect-[.79] sm:aspect-[.78] bg-warm">
        <Link href={`/product/${product.slug}`} className="block h-full" aria-label={`عرض ${product.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={product.name} loading={index < 4 ? "eager" : "lazy"} className="h-full w-full object-cover" />
        </Link>
        {product.badge && <span className="absolute top-3 right-3 bg-paper/95 px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold tracking-wide uppercase">{product.badge}</span>}
        {outOfStock && <span className="absolute top-3 left-3 bg-neutral-900 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white">Out</span>}
        {product.isNew && !product.badge && <span className="absolute top-3 right-3 bg-paper/95 px-2.5 py-1 text-[10px] font-extrabold tracking-wide">جديد</span>}
        <button type="button" onClick={() => toggleWishlist(product.slug)} aria-label={wished ? "إزالة من المفضلة" : "أضف للمفضلة"} className={`absolute top-3 left-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${wished ? "bg-white text-accent" : "bg-white/90 text-ink hover:bg-white"}`}><HeartIcon className="w-[17px] h-[17px]" filled={wished} /></button>
        <div className="absolute inset-x-3 bottom-3 hidden sm:block translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button type="button" disabled={outOfStock} onClick={() => addToCart(product, size, color, 1)} className="w-full min-h-11 bg-white text-ink text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-ink hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"><BagIcon className="w-4 h-4" />{outOfStock ? "نفد" : "إضافة سريعة للحقيبة"}</button>
        </div>
      </div>

      <div className="pt-3 sm:pt-4">
        <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-muted mb-1.5">
          <span className="uppercase tracking-[.12em]">{getCategoryLabel(product.category)}</span>
          {product.colors.length > 0 && <div className="flex items-center gap-1.5" aria-label="الألوان المتاحة">{product.colors.slice(0, 4).map((swatch) => <button key={swatch.hex} title={swatch.name} type="button" onClick={() => setColor(swatch.name)} className={`w-3.5 h-3.5 rounded-full ring-1 ring-black/10 ${color === swatch.name ? "ring-2 ring-ink ring-offset-1" : ""}`} style={{ backgroundColor: swatch.hex }} />)}</div>}
        </div>
        <Link href={`/product/${product.slug}`} className="font-bold text-sm sm:text-[15px] leading-snug hover:text-accent transition-colors line-clamp-1">{product.name}</Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2"><span className="font-num font-extrabold text-sm sm:text-base" dir="ltr">{formatEGP(product.price)}</span>{product.oldPrice && <span className="font-num text-[11px] text-muted line-through" dir="ltr">{formatEGP(product.oldPrice)}</span>}</div>
          <span className="text-[10px] text-muted">{outOfStock ? "نفد" : product.stock > 0 ? `متبقي ${product.stock}` : "نفد"}</span>
        </div>
        <div className="sm:hidden mt-3 flex gap-2">
          {product.sizes.length > 0 && <select aria-label="اختيار المقاس" value={size} onChange={(event) => setSize(event.target.value)} className="min-w-0 flex-1 bg-white border border-stone px-2 py-2 text-xs font-bold">{product.sizes.map((option) => <option key={option} value={option}>{option}</option>)}</select>}
          <button type="button" disabled={outOfStock} onClick={() => addToCart(product, size, color, 1)} aria-label="إضافة للحقيبة" className="w-10 h-9 bg-ink text-white flex items-center justify-center"><BagIcon className="w-4 h-4" /></button>
        </div>
      </div>
    </article>
  );
}
