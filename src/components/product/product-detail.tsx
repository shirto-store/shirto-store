"use client";

import Link from "next/link";
import { useState } from "react";
import { getSizeStock, type Product } from "@/lib/products-data";
import { useShop } from "@/context/shop-context";
import { BagIcon, CheckIcon, HeartIcon, MinusIcon, PlusIcon, TruckIcon } from "@/components/brand-icons";
import { formatEGP, getCategoryLabel } from "@/lib/constants";

export default function ProductDetail({ product }: { product: Product }) {
  const { settings, addToCart, buyNow, toggleWishlist, isWishlisted } = useShop();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || "");
  const [quantity, setQuantity] = useState(1);
  const [openPanel, setOpenPanel] = useState("description");
  const wished = isWishlisted(product.slug);
  const images = product.images.length ? product.images : ["/images/shirto-editorial-man.jpg"];
  const image = images[activeImage] || images[0];
  const outOfStock = product.stock <= 0;
const vs = (product as Product & { variantStock?: Record<string, number> }).variantStock;
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const cNorm = norm(selectedColor || "");
const sNorm = norm(selectedSize || "");

let matchedStock: number | undefined;
if (vs && cNorm && sNorm) {
  for (const [rawKey, val] of Object.entries(vs)) {
    const cleanKey = norm(rawKey);
    const parts = cleanKey.split(/__|:/);
    if (parts.length === 2 && norm(parts[0]) === cNorm && norm(parts[1]) === sNorm) {
      matchedStock = Number(val);
      break;
    }
  }
}

const selectedSizeStock = selectedSize
  ? (matchedStock !== undefined ? matchedStock : 0)
  : product.stock;
const maxQty = Math.max(1, selectedSizeStock);
  const sizeOutOfStock = Boolean(selectedSize) && selectedSizeStock <= 0;
  const materialText = (product as Product & { material?: string }).material || "";

  return (
    <section className="shirto-container pt-8 sm:pt-12 pb-20">
      <div className="text-[10px] text-muted mb-5">
        <Link href="/">الرئيسية</Link>
        <span className="mx-2">/</span>
        <Link href="/shop">المتجر</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
        <div className="lg:sticky lg:top-32">
          <div className="relative image-editorial aspect-[.8] bg-warm">
            <img src={image} alt={product.name} className="w-full h-full object-cover" />
            <button
              type="button"
              aria-label={wished ? "إزالة من المفضلة" : "إضافة للمفضلة"}
              onClick={() => toggleWishlist(product.slug)}
              className={`absolute top-4 left-4 w-10 h-10 flex items-center justify-center rounded-full ${
                wished ? "bg-white text-accent" : "bg-white/90"
              }`}
            >
              <HeartIcon className="w-[19px] h-[19px]" filled={wished} />
            </button>
            {product.badge && (
              <span className="absolute top-4 right-4 bg-paper/95 px-3 py-1.5 text-[10px] font-extrabold">
                {product.badge}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 mt-3">
              {images.slice(0, 4).map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`image-editorial aspect-[.8] border ${
                    activeImage === index ? "border-ink" : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:pt-6">
          <p className="text-[10px] uppercase tracking-[.2em] text-accent font-extrabold">
            {getCategoryLabel(product.category)} · SHIRTO
          </p>
          <h1 className="serif-display font-extrabold text-3xl sm:text-5xl leading-tight mt-3">
            {product.name}
          </h1>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-num font-extrabold text-2xl" dir="ltr">
              {formatEGP(product.price)}
            </span>
            {product.oldPrice && (
              <span className="font-num text-sm text-muted line-through" dir="ltr">
                {formatEGP(product.oldPrice)}
              </span>
            )}
          </div>
          <p className="mt-6 text-sm text-muted leading-7">
            {product.description || "قطعة أنيقة بتفاصيل مختارة لتكون جزءًا أساسيًا من إطلالتك اليومية."}
          </p>

          {product.colors.length > 0 && (
            <div className="mt-7">
              <div className="text-xs font-extrabold mb-3">
                اللون <span className="text-muted font-normal">— {selectedColor}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    aria-label={color.name}
                    aria-pressed={selectedColor === color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-8 h-8 rounded-full border border-black/10 flex items-center justify-center ${
                      selectedColor === color.name ? "ring-2 ring-ink ring-offset-2" : ""
                    }`}
                    style={{ backgroundColor: color.hex }}
                  >
                    {selectedColor === color.name && <CheckIcon className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold">
                  اختار المقاس <span className="text-accent">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setOpenPanel(openPanel === "size" ? "" : "size")}
                  className="text-[10px] text-muted underline underline-offset-4"
                >
                  دليل المقاسات
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selectedSize === size}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-12 h-11 border px-3 font-num text-xs font-extrabold transition-colors ${
                      selectedSize === size
                        ? "bg-ink text-white border-ink"
                        : "border-ink/15 hover:border-ink"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {openPanel === "size" && (
            <div className="mt-4 bg-warm p-4 text-xs text-muted leading-6">
              اختار المقاس اللي تلبسه عادة. لو محتار بين مقاسين، راجع وصف المنتج أو ابعتلنا على واتساب{" "}
              {settings.whatsapp && (
                <a className="text-accent underline" href={`https://wa.me/${settings.whatsapp}`}>
                  للمساعدة.
                </a>
              )}
            </div>
          )}

   {sizeOutOfStock ? (
        <p className="mt-4 text-[11px] text-accent font-bold">نفد هذا المقاس</p>
      ) : (
        <p className="mt-4 text-[11px] text-muted font-medium">
          متاح{" "}
          {product.variantStock?.[`${selectedColor}__${selectedSize}`] ??
            product.variantStock?.[`${selectedColor}:${selectedSize}`] ??
            product.variantStock?.[selectedSize] ??
            0}
        </p>
      )}
          <div className="mt-8 pt-6 border-t border-ink/10 flex items-center gap-3">
            <div className="flex items-center border border-ink/15 h-12" dir="ltr">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                className="w-10 h-full flex items-center justify-center"
              >
                <MinusIcon className="w-3.5 h-3.5" />
              </button>
              <span className="font-num text-sm font-extrabold w-7 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(maxQty, value + 1))}
                className="w-10 h-full flex items-center justify-center"
              >
                <PlusIcon className="w-3.5 h-3.5" />
              </button>
            </div>
           <button
  type="button"
  disabled={sizeOutOfStock}
  onClick={() => {
    if (sizeOutOfStock) return;
    addToCart(product, selectedSize, selectedColor, quantity);
  }}
  className="btn-primary flex-1 disabled:bg-stone disabled:border-stone disabled:opacity-50 disabled:cursor-not-allowed"
>
  <BagIcon className="w-4 h-4" />
  {sizeOutOfStock ? "غير متوفر حاليًا" : "أضف إلى الحقيبة"}
</button>
</div>

<button
  type="button"
  disabled={sizeOutOfStock}
  onClick={() => {
    if (sizeOutOfStock) return;
    buyNow(product, selectedSize, selectedColor, quantity);
  }}
  className="mt-3 w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
>
  اشترِ الآن
</button>

          <div className="mt-6 flex items-start gap-3 bg-warm/70 p-4">
            <TruckIcon className="w-4 h-4 mt-0.5 shrink-0" />
            <div className="text-[11px] leading-6">
              <p className="font-extrabold">توصيل لباب البيت</p>
              <p className="text-muted">الشحن حسب المحافظة — يظهر السعر في خطوة البيانات.</p>
            </div>
          </div>

          <div className="mt-8 border-t border-ink/10">
            <div className="border-b border-ink/10 py-3">
              <p className="text-sm font-semibold">التفاصيل</p>
              <p className="mt-1 text-xs text-muted">{product.description || ""}</p>
            </div>
            <div className="border-b border-ink/10 py-3">
              <p className="text-sm font-semibold">الخامة والعناية</p>
              <p className="mt-1 text-xs text-muted">{materialText}</p>
            </div>
            <div className="border-b border-ink/10 py-3">
              <p className="text-sm font-semibold">الشحن والاستبدال</p>
              <p className="mt-1 text-xs text-muted">تختلف رسوم ومدة الشحن حسب المحافظة.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
