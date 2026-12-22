"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/context/shop-context";
import { BrandLogo } from "@/components/brand-logo";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon } from "@/components/brand-icons";

const NAV_LINKS = [
  { href: "/", label: "اطلب الآن" },
  { href: "/shop", label: "المتجر" },
  { href: "/story", label: "عن Shirto" },
  { href: "/contact", label: "تواصل معنا" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, cartCount, wishlist, openCart, openWishlist } = useShop();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : "/shop");
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-xl">
      <div className="bg-ink text-paper min-h-[30px] flex items-center justify-center px-4 text-[10px] sm:text-[11px] font-bold tracking-wide">
        <span className="text-center">{settings.announcement || "Shirto Store · اختياراتك، بأسلوبك"}</span>
      </div>

      <div className="border-b border-ink/10">
        <div className="shirto-container h-[76px] lg:h-[88px] flex items-center justify-between gap-5">
          <div className="shrink-0"><BrandLogo size="md" /></div>

          <nav className="hidden lg:flex items-center justify-center gap-9" aria-label="القائمة الرئيسية">
            {NAV_LINKS.map((item) => {
              const hrefPath = item.href.split("?")[0];
              const active = pathname === hrefPath || (hrefPath === "/shop" && pathname.startsWith("/product/"));
              return <Link key={item.href} href={item.href} className={`text-[13px] font-bold transition-colors hover:text-accent ${active ? "text-accent" : "text-ink/80"}`}>{item.label}</Link>;
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button type="button" onClick={() => { setSearchOpen((value) => !value); setMobileOpen(false); }} aria-label="بحث" className="w-10 h-10 flex items-center justify-center hover:bg-warm rounded-full transition-colors"><SearchIcon className="w-[19px] h-[19px]"/></button>
            <button type="button" onClick={openWishlist} aria-label="المفضلة" className="relative w-10 h-10 flex items-center justify-center hover:bg-warm rounded-full transition-colors"><HeartIcon className="w-[19px] h-[19px]" filled={wishlist.length > 0}/>{wishlist.length > 0 && <span className="absolute top-0 right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-ink text-white font-num text-[9px] flex items-center justify-center">{wishlist.length}</span>}</button>
            <button type="button" onClick={() => openCart("bag")} aria-label="حقيبة التسوق" className="relative w-10 h-10 flex items-center justify-center hover:bg-warm rounded-full transition-colors"><BagIcon className="w-[19px] h-[19px]"/>{cartCount > 0 && <span className="absolute top-0 right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-accent text-white font-num text-[9px] flex items-center justify-center">{cartCount}</span>}</button>
            <button type="button" onClick={() => { setMobileOpen((value) => !value); setSearchOpen(false); }} aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"} className="lg:hidden w-10 h-10 flex items-center justify-center hover:bg-warm rounded-full"><MenuIcon className="w-5 h-5"/></button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden bg-white border-b border-ink/10"><form onSubmit={submitSearch} className="shirto-container py-4 flex gap-3"><div className="relative flex-1"><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن موديل، لون أو تصنيف..." className="input-clean pl-11"/><SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted"/></div><button className="btn-primary min-h-0 py-2.5">بحث</button></form></motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="lg:hidden absolute top-full inset-x-0 bg-paper border-b border-ink/10 shadow-xl"><nav className="shirto-container py-4 flex flex-col" aria-label="القائمة على الهاتف">{NAV_LINKS.map((item) => <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="py-3.5 border-b border-ink/10 font-bold text-sm">{item.label}<span className="float-left text-muted">←</span></Link>)}<Link href="/admin" onClick={() => setMobileOpen(false)} className="mt-4 text-xs text-muted">إدارة المتجر</Link></nav></motion.div>}
      </AnimatePresence>
    </header>
  );
}
