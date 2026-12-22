"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@/lib/products-data";
import { useShop } from "@/context/shop-context";
import { CloseIcon, HeartIcon, BagIcon } from "./brand-icons";
import { formatEGP } from "@/lib/constants";

export default function WishlistDrawer({ products }: { products: Product[] }) {
  const { wishlist, wishlistOpen, closeWishlist, toggleWishlist, addToCart } = useShop();
  const saved = products.filter((product) => wishlist.includes(product.slug));
  return <AnimatePresence>{wishlistOpen && <>
    <motion.button aria-label="إغلاق المفضلة" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeWishlist} className="fixed inset-0 z-50 bg-ink/45 cursor-default"/>
    <motion.aside role="dialog" aria-modal="true" aria-label="قائمة المفضلة" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 300, damping: 32 }} className="fixed top-0 bottom-0 left-0 z-[51] flex w-full max-w-[430px] flex-col border-r border-ink/10 bg-paper shadow-2xl">
      <div className="flex items-center justify-between border-b border-ink/10 px-5 py-5"><div className="flex items-center gap-3"><HeartIcon className="w-5 h-5"/><h2 className="font-extrabold text-lg">قائمة أمنياتك</h2><span className="font-num text-xs text-muted">{saved.length}</span></div><button onClick={closeWishlist} aria-label="إغلاق" className="w-9 h-9 rounded-full border border-ink/15 flex items-center justify-center"><CloseIcon className="w-4 h-4"/></button></div>
      <div className="flex-1 overflow-y-auto p-5 space-y-4">{saved.length === 0 ? <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center"><HeartIcon className="w-9 h-9 text-muted"/><h3 className="mt-5 font-extrabold">لسه مفيش منتجات محفوظة</h3><p className="mt-2 text-xs text-muted">اضغط على القلب بجوار أي موديل عجبك.</p><Link href="/shop" onClick={closeWishlist} className="btn-primary mt-5">اكتشف التشكيلة</Link></div> : saved.map((product) => <div key={product.slug} className="flex gap-3 pb-4 border-b border-ink/10"><Link href={`/product/${product.slug}`} onClick={closeWishlist} className="w-[74px] h-[90px] bg-warm shrink-0"><img src={product.images[0] || "/images/shirto-editorial-man.jpg"} alt={product.name} className="w-full h-full object-cover"/></Link><div className="flex-1 min-w-0"><div className="flex justify-between gap-2"><Link href={`/product/${product.slug}`} onClick={closeWishlist} className="text-sm font-bold line-clamp-2">{product.name}</Link><button type="button" onClick={() => toggleWishlist(product.slug)} aria-label="إزالة من المفضلة" className="text-muted"><CloseIcon className="w-4 h-4"/></button></div><p className="font-num text-sm font-extrabold mt-2">{formatEGP(product.price)}</p><button type="button" onClick={() => addToCart(product, product.sizes[0] || "", product.colors[0]?.name || "")} className="mt-2 flex items-center gap-1.5 text-[11px] font-extrabold hover:text-accent"><BagIcon className="w-3.5 h-3.5"/>إضافة للحقيبة</button></div></div>)}</div>
    </motion.aside>
  </>}</AnimatePresence>;
}
