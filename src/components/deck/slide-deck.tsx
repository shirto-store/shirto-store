"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import type { Product } from "@/lib/products-data";
import { useShop } from "@/context/shop-context";
import {
  CATEGORIES,
  buildWhatsAppUrl,
  formatEGP,
  getCategoryLabel,
  type ShippingZone,
  type StoreSettings,
} from "@/lib/constants";
import {
  ArrowLeftIcon,
  BagIcon,
  CheckIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  TruckIcon,
  WhatsAppIcon,
} from "@/components/brand-icons";

type Props = {
  products: Product[];
  settings: StoreSettings;
  zones: ShippingZone[];
};

type OrderResult = {
  orderNumber: string;
  subtotal: number;
  shipping: number;
  total: number;
  whatsappUrl: string | null;
  whatsappMessage: string;
  etaDays: string | null;
};

const STEP_LABELS = ["Shirto", "الموديلات", "بياناتك", "التأكيد"];
const CUSTOMER_STORAGE = "shirto-customer-v1";

export default function SlideDeck({ products, settings, zones }: Props) {
  const { cart, cartCount, cartSubtotal, addToCart, updateQty, removeFromCart, clearCart } = useShop();
  const [index, setIndex] = useState(0);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<Record<string, { size: string; color: string }>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(zones[0]?.governorate || "");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OrderResult | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const total = STEP_LABELS.length;

  // Remember customer info locally to make repeat orders faster.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CUSTOMER_STORAGE);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.name) setName(data.name);
        if (data.phone) setPhone(data.phone);
        if (data.city && zones.some((zone) => zone.governorate === data.city)) setCity(data.city);
        if (data.address) setAddress(data.address);
      }
    } catch {}
  }, [zones]);
  useEffect(() => {
    try { localStorage.setItem(CUSTOMER_STORAGE, JSON.stringify({ name, phone, city, address })); } catch {}
  }, [name, phone, city, address]);

  const goTo = useCallback((next: number) => {
    setIndex(Math.max(0, Math.min(total - 1, next)));
  }, [total]);

  // Keyboard navigation (RTL: ArrowLeft = next).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.key === "ArrowLeft") goTo(index + 1);
      if (event.key === "ArrowRight") goTo(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, index]);

  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (!touchStart.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    // RTL layout: swipe to the right reveals the next slide.
    if (dx > 0) goTo(index + 1); else goTo(index - 1);
  };

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("ar");
    return products.filter((product) => {
      if (product.stock <= 0) return false;
      if (category !== "all" && product.category !== category) return false;
      if (!needle) return true;
      return [product.name, product.description, ...product.colors.map((color) => color.name)].join(" ").toLocaleLowerCase("ar").includes(needle);
    });
  }, [products, category, query]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    products.filter((product) => product.stock > 0).forEach((product) => counts.set(product.category, (counts.get(product.category) || 0) + 1));
    return counts;
  }, [products]);

  const activeZone = zones.find((zone) => zone.governorate === city) || null;
  const shippingFee = cart.length === 0 ? 0 : (activeZone ? activeZone.fee : settings.shippingFee);
  const grandTotal = cartSubtotal + shippingFee;
  const phoneValid = phone.replace(/\D/g, "").length >= 10;
  const formValid = name.trim().length >= 2 && phoneValid && city && address.trim().length >= 5;

  const pickSize = (product: Product, size: string) => setSelection((prev) => ({ ...prev, [product.slug]: { size, color: prev[product.slug]?.color || product.colors[0]?.name || "" } }));
  const pickColor = (product: Product, color: string) => setSelection((prev) => ({ ...prev, [product.slug]: { size: prev[product.slug]?.size || product.sizes[0] || "", color } }));
  const handleAdd = (product: Product) => {
    const picked = selection[product.slug] || { size: product.sizes[0] || "", color: product.colors[0]?.name || "" };
    addToCart(product, picked.size, picked.color, 1, false);
  };

  async function submitOrder(event: FormEvent) {
    event.preventDefault();
    if (!cart.length) { setError("أضف قطعة واحدة على الأقل من سلايد الموديلات."); goTo(1); return; }
    if (!formValid) { setError("اكتب اسمك ورقم موبايل صحيح والمحافظة والعنوان بالتفصيل."); return; }
    setSubmitting(true); setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: name.trim(), phone: phone.trim(), city, address: address.trim(), notes: notes.trim(), items: cart.map((item) => ({ slug: item.slug, size: item.size, color: item.color, qty: item.qty })) }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) { setError(data.message || "تعذّر تسجيل الطلب."); return; }
      setResult(data);
      clearCart();
      goTo(3);
    } catch {
      setError("تأكد من اتصال الإنترنت وحاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  const previewMessage = useMemo(() => {
    const lines = cart.map((item, i) => `${i + 1}. ${item.name}${item.size ? ` — ${item.size}` : ""}${item.color ? ` — ${item.color}` : ""} × ${item.qty} = ${item.price * item.qty} ${settings.currency}`).join("\n");
    return `مرحبًا ${settings.storeName || "Shirto Store"}، أريد تأكيد طلبي:\nالاسم: ${name || "—"}\nالموبايل: ${phone || "—"}\nالمحافظة: ${city || "—"}\nالعنوان: ${address || "—"}\n———\n${lines || "لم يتم اختيار قطع بعد"}\n———\nالشحن (${city || "—"}): ${shippingFee} ${settings.currency}\nالإجمالي: ${grandTotal} ${settings.currency}\nالدفع عند الاستلام.`;
  }, [cart, name, phone, city, address, shippingFee, grandTotal, settings]);

  const whatsappHref = result?.whatsappUrl || (settings.whatsapp ? buildWhatsAppUrl(settings.whatsapp, result?.whatsappMessage || previewMessage) : null);

  return (
    <section className="deck" aria-roledescription="carousel" aria-label="تجربة الطلب في Shirto" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="deck-progress" aria-hidden="true"><span style={{ width: `${((index + 1) / total) * 100}%` }} /></div>
      <div className="deck-step" aria-live="polite" dir="ltr">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</div>

      {index !== 0 && (
        <button type="button" onClick={() => goTo(2)} className="deck-float-cart inline-flex items-center gap-2 bg-ink text-white px-3.5 py-2 text-[11px] font-extrabold shadow-lg" aria-label="عرض الحقيبة">
          <BagIcon className="w-4 h-4" />
          <span className="font-num">{cartCount}</span>
          <span className="hidden sm:inline">· {formatEGP(cartSubtotal)}</span>
        </button>
      )}

      {/* RTL: "previous" sits on the right (arrow pointing right), "next" on the left (arrow pointing left) */}
      <button type="button" className="deck-arrow deck-arrow-prev" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="السلايد السابق"><ArrowLeftIcon className="w-5 h-5 rotate-180" /></button>
      <button type="button" className="deck-arrow deck-arrow-next" onClick={() => goTo(index + 1)} disabled={index === total - 1} aria-label="السلايد التالي"><ArrowLeftIcon className="w-5 h-5" /></button>

      <div className="deck-dots" role="tablist" aria-label="التنقل بين السلايدات">
        {STEP_LABELS.map((label, i) => (
          <button key={label} type="button" role="tab" aria-label={`${i + 1}. ${label}`} aria-current={i === index ? "step" : undefined} className="deck-dot" onClick={() => goTo(i)} />
        ))}
      </div>

      {/* RTL: slides advance to the left visually, so translate positive X */}
      <div className="deck-track" style={{ transform: `translateX(${index * 100}%)` }}>
        {/* ---------- SLIDE 1: Brand ---------- */}
        <article className="deck-slide" aria-hidden={index !== 0} aria-label="1. الشعار واسم البراند">
          <div className="deck-slide-inner bg-warm relative">
            <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
              <div className="absolute -right-24 -top-24 w-[420px] h-[420px] rounded-full border border-ink/5" />
              <div className="absolute -left-32 -bottom-32 w-[520px] h-[520px] rounded-full border border-ink/5" />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16">
              <div className="rise w-[250px] sm:w-[340px] lg:w-[400px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/shirto-logo.svg" alt="شعار Shirto" className="w-full h-auto" />
              </div>
              <p className="rise rise-2 -mt-1 font-display text-[11px] sm:text-xs tracking-[.42em] uppercase text-muted">STORE</p>
              <h1 className="rise rise-3 mt-8 serif-display font-extrabold text-[40px] sm:text-[62px] lg:text-[74px] leading-[1.15] text-ink"></h1>
              <p className="rise rise-4 mt-5 max-w-md text-sm sm:text-base text-muted leading-8">قطعة بسيطة، حضور مختلف. اختار موديلك، اكتب بياناتك، وأكّد طلبك على واتساب في أربع خطوات.</p>
              <div className="rise rise-4 mt-9 flex flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={() => goTo(1)} className="btn-primary">ابدأ التسوق<ArrowLeftIcon className="w-4 h-4" /></button>
                <Link href="/shop" className="btn-secondary">تصفح الكتالوج الكامل</Link>
              </div>
              <div className="rise rise-4 mt-12 grid grid-cols-3 gap-4 sm:gap-8 text-[10px] sm:text-xs text-muted">
                <span className="flex items-center gap-2"><TruckIcon className="w-4 h-4" />توصيل لكل المحافظات</span>
                <span className="flex items-center gap-2"><ShieldIcon className="w-4 h-4" />دفع عند الاستلام</span>
                <span className="flex items-center gap-2"><WhatsAppIcon className="w-4 h-4" />تأكيد عبر واتساب</span>
              </div>
            </div>
            <div className="pb-20 text-center text-[10px] tracking-[.3em] uppercase text-muted/70">اسحب أو اضغط السهم للمتابعة</div>
          </div>
        </article>

        {/* ---------- SLIDE 2: Products & prices ---------- */}
        <article className="deck-slide" aria-hidden={index !== 1} aria-label="2. الملابس والأسعار">
          <div className="deck-slide-inner">
            <div className="shirto-container pt-14 pb-28">
             <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
  <div className="flex flex-col items-start gap-2">
<div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-black/10 bg-white/80 backdrop-blur-sm shadow-xs">
  <BrandLogo size="sm" />
  <span className="serif-display font-extrabold tracking-tight text-sm sm:text-base text-foreground leading-none">
    Shirto Store
  </span>
</div>
    <div>
      <p className="text-[10px] uppercase tracking-[.22em] text-accent font-extrabold">
        STEP 02 · THE COLLECTION
      </p>
      <h2 className="serif-display font-extrabold text-3xl sm:text-5xl mt-2">
        اختار موديلك
      </h2>
      <p className="text-xs sm:text-sm text-muted mt-2">
        السعر تحت كل قطعة — اختر المقاس واللون ثم أضفها إلى الحقيبة.
      </p>
    </div>
  </div>
  
                <div className="relative w-full sm:w-72">
                  <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن موديل أو لون" className="input-clean pr-9" aria-label="بحث" />
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
                <button type="button" onClick={() => setCategory("all")} className={`shrink-0 px-4 py-2 text-xs font-extrabold rounded-full border ${category === "all" ? "bg-ink text-white border-ink" : "border-ink/15 hover:border-ink"}`}>الكل <span className="opacity-60 font-num">{products.filter((p) => p.stock > 0).length}</span></button>
                {CATEGORIES.filter((item) => categoryCounts.has(item.key)).map((item) => (
                  <button key={item.key} type="button" onClick={() => setCategory(item.key)} className={`shrink-0 px-4 py-2 text-xs font-extrabold rounded-full border ${category === item.key ? "bg-ink text-white border-ink" : "border-ink/15 hover:border-ink"}`}>{item.label} <span className="opacity-60 font-num">{categoryCounts.get(item.key)}</span></button>
                ))}
              </div>

              {visibleProducts.length ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10">
                  {visibleProducts.map((product) => {
                    const picked = selection[product.slug] || { size: product.sizes[0] || "", color: product.colors[0]?.name || "" };
                    const inCart = cart.filter((item) => item.slug === product.slug).reduce((sum, item) => sum + item.qty, 0);
                    return (
                      <div key={product.slug} className="group flex flex-col min-w-0">
                        <Link href={`/product/${product.slug}`} className="relative image-editorial aspect-[.8] block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={product.images[0] || "/images/shirto-editorial-man.jpg"} alt={product.name} loading="lazy" className="w-full h-full object-cover" />
                          {product.badge && <span className="absolute top-3 right-3 bg-paper/95 px-2.5 py-1 text-[10px] font-extrabold">{product.badge}</span>}
                          {inCart > 0 && <span className="absolute top-3 left-3 bg-ink text-white px-2.5 py-1 text-[10px] font-extrabold font-num">في الحقيبة ×{inCart}</span>}
                        </Link>
                        <div className="pt-3">
                          <p className="text-[10px] uppercase tracking-[.12em] text-muted">{getCategoryLabel(product.category)}</p>
                          <h3 className="font-bold text-sm sm:text-[15px] leading-snug mt-1 line-clamp-1">{product.name}</h3>
                          <div className="mt-2 flex items-baseline gap-2">
                            <span className="font-num font-extrabold text-base sm:text-lg" dir="ltr">{formatEGP(product.price)}</span>
                            {product.oldPrice && <span className="font-num text-[11px] text-muted line-through" dir="ltr">{formatEGP(product.oldPrice)}</span>}
                          </div>
                          {product.sizes.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5" aria-label="المقاسات">
                              {product.sizes.map((size) => (
                                <button key={size} type="button" onClick={() => pickSize(product, size)} aria-pressed={picked.size === size} className={`min-w-9 h-8 px-2 border text-[11px] font-num font-bold ${picked.size === size ? "bg-ink text-white border-ink" : "border-ink/15 hover:border-ink"}`}>{size}</button>
                              ))}
                            </div>
                          )}
                          {product.colors.length > 0 && (
                            <div className="mt-2.5 flex items-center gap-2" aria-label="الألوان">
                              {product.colors.map((color) => (
                                <button key={color.hex + color.name} type="button" title={color.name} aria-label={color.name} aria-pressed={picked.color === color.name} onClick={() => pickColor(product, color.name)} className={`w-5 h-5 rounded-full border border-black/10 ${picked.color === color.name ? "ring-2 ring-ink ring-offset-1" : ""}`} style={{ backgroundColor: color.hex }} />
                              ))}
                              <span className="text-[10px] text-muted mr-1">{picked.color}</span>
                            </div>
                          )}
                          <button type="button" onClick={() => handleAdd(product)} className="mt-3 w-full min-h-10 bg-ink text-white text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-accent transition-colors">
                            <PlusIcon className="w-4 h-4" />أضف إلى الحقيبة
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-16 sm:py-24 text-center border-y border-ink/10">
                  {products.filter((p) => p.stock > 0).length === 0 ? (
                    <>
                      <p className="text-[10px] uppercase tracking-[.25em] text-accent font-extrabold mb-3">SHIRTO COLLECTION</p>
                      <h3 className="serif-display font-extrabold text-3xl mb-3">التشكيلة بتتجهّز</h3>
                      <p className="text-sm text-muted max-w-md mx-auto leading-7">لسه مفيش موديلات مضافة. أضف أول موديل من لوحة التحكم وهيظهر هنا بسعره فورًا.</p>
                      <Link href="/admin" className="inline-block mt-6 text-xs font-bold underline underline-offset-4 text-accent">افتح لوحة الإدارة</Link>
                    </>
                  ) : (
                    <>
                      <h3 className="serif-display font-extrabold text-2xl mb-2">مفيش نتائج للبحث ده</h3>
                      <button type="button" onClick={() => { setQuery(""); setCategory("all"); }} className="mt-3 text-xs font-bold underline underline-offset-4">مسح الفلاتر</button>
                    </>
                  )}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="sticky bottom-0 z-20 bg-paper/95 backdrop-blur border-t border-ink/10">
                <div className="shirto-container py-3 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-extrabold"><span className="font-num">{cartCount}</span> قطعة في الحقيبة</p>
                    <p className="text-muted font-num">{formatEGP(cartSubtotal)}</p>
                  </div>
                  <button type="button" onClick={() => goTo(2)} className="btn-primary min-h-11 py-2">أكمل بياناتك<ArrowLeftIcon className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </article>

        {/* ---------- SLIDE 3: Customer details ---------- */}
        <article className="deck-slide" aria-hidden={index !== 2} aria-label="3. بيانات العميل">
          <div className="deck-slide-inner bg-white">
            <form onSubmit={submitOrder} className="shirto-container pt-14 pb-28 grid lg:grid-cols-[1.1fr_.9fr] gap-8 lg:gap-12">
              <div>
                <p className="text-[10px] uppercase tracking-[.22em] text-accent font-extrabold">STEP 03 · YOUR DETAILS</p>
                <h2 className="serif-display font-extrabold text-3xl sm:text-5xl mt-2">بيانات التوصيل</h2>
                <p className="text-xs sm:text-sm text-muted mt-2 leading-7">اكتب بياناتك بدقة عشان المندوب يوصلك بسهولة. الدفع عند الاستلام.</p>

                <div className="mt-7 grid sm:grid-cols-2 gap-4">
                  <label className="block text-xs font-extrabold sm:col-span-2">الاسم بالكامل *
                    <input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} className="input-clean mt-1.5" placeholder="مثال: أحمد محمد علي" autoComplete="name" />
                  </label>
                  <label className="block text-xs font-extrabold">رقم الموبايل *
                    <input required type="tel" inputMode="numeric" dir="ltr" value={phone} onChange={(event) => setPhone(event.target.value)} className="input-clean mt-1.5 text-left font-num" placeholder="01xxxxxxxxx" autoComplete="tel" />
                    {phone && !phoneValid && <span className="block mt-1 text-[10px] text-accent font-bold">اكتب رقم موبايل صحيح (11 رقم).</span>}
                  </label>
                  <label className="block text-xs font-extrabold">المحافظة *
                    <select required value={city} onChange={(event) => setCity(event.target.value)} className="input-clean mt-1.5">
                      {zones.map((zone) => <option key={zone.id} value={zone.governorate}>{zone.governorate} — شحن {zone.fee} {settings.currency}</option>)}
                    </select>
                  </label>
                  <label className="block text-xs font-extrabold sm:col-span-2">العنوان بالتفصيل *
                    <textarea required minLength={5} rows={3} value={address} onChange={(event) => setAddress(event.target.value)} className="input-clean mt-1.5 resize-y" placeholder="المدينة / المنطقة، اسم الشارع، رقم العمارة، الدور والشقة، علامة مميزة" autoComplete="street-address" />
                  </label>
                  <label className="block text-xs font-extrabold sm:col-span-2">ملاحظات (اختياري)
                    <input value={notes} onChange={(event) => setNotes(event.target.value)} className="input-clean mt-1.5" placeholder="مثال: الاتصال قبل الوصول" />
                  </label>
                </div>

                {activeZone && (
                  <div className="mt-5 flex items-start gap-3 bg-warm p-4 text-xs leading-6">
                    <TruckIcon className="w-4 h-4 mt-1 shrink-0" />
                    <div>
                      <p className="font-extrabold">الشحن إلى {activeZone.governorate}: {activeZone.fee} {settings.currency}</p>
                      <p className="text-muted">مدة التوصيل المتوقعة {activeZone.etaDays} أيام عمل.</p>
                    </div>
                  </div>
                )}
                {error && <p className="mt-4 text-xs text-accent font-bold bg-[#8d4b4214] p-3">{error}</p>}
              </div>

              <aside className="lg:sticky lg:top-6 self-start bg-paper border border-ink/10 p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-extrabold">ملخص الطلب</h3>
                  <span className="font-num text-xs text-muted">{cartCount} قطعة</span>
                </div>
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <BagIcon className="w-8 h-8 mx-auto text-muted" />
                    <p className="mt-3 text-xs text-muted">الحقيبة فاضية — ارجع لسلايد الموديلات.</p>
                    <button type="button" onClick={() => goTo(1)} className="btn-secondary mt-4 min-h-10 py-2 text-xs">اختار موديل</button>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pl-1">
                    {cart.map((item) => (
                      <div key={item.key} className="flex gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image || "/images/shirto-editorial-man.jpg"} alt={item.name} className="w-14 h-[68px] object-cover bg-warm" />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between gap-2">
                            <p className="text-xs font-bold line-clamp-1">{item.name}</p>
                            <button type="button" onClick={() => removeFromCart(item.key)} aria-label="إزالة" className="text-muted hover:text-accent"><CloseIcon className="w-3.5 h-3.5" /></button>
                          </div>
                          <p className="text-[10px] text-muted mt-0.5">{item.size || "مقاس موحّد"}{item.color ? ` · ${item.color}` : ""}</p>
                          <div className="mt-1.5 flex items-center justify-between">
                            <div className="flex items-center border border-ink/15 rounded-full h-7" dir="ltr">
                              <button type="button" onClick={() => updateQty(item.key, -1)} aria-label="تقليل" className="w-7 h-6 flex items-center justify-center"><MinusIcon className="w-3 h-3" /></button>
                              <span className="font-num text-[11px] font-bold w-5 text-center">{item.qty}</span>
                              <button type="button" onClick={() => updateQty(item.key, 1)} aria-label="زيادة" className="w-7 h-6 flex items-center justify-center"><PlusIcon className="w-3 h-3" /></button>
                            </div>
                            <span className="font-num text-xs font-extrabold">{formatEGP(item.price * item.qty)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-5 pt-4 border-t border-ink/10 space-y-2 text-sm">
                  <div className="flex justify-between text-muted"><span>المجموع</span><span className="font-num">{formatEGP(cartSubtotal)}</span></div>
                  <div className="flex justify-between text-muted"><span>الشحن{activeZone ? ` (${activeZone.governorate})` : ""}</span><span className="font-num">{cart.length === 0 ? "—" : formatEGP(shippingFee)}</span></div>
                  <div className="flex justify-between font-extrabold text-base pt-2 border-t border-ink/10"><span>الإجمالي</span><span className="font-num">{formatEGP(grandTotal)}</span></div>
                </div>
                <button type="submit" disabled={submitting || cart.length === 0} className="btn-primary w-full mt-5 disabled:opacity-50">
                  {submitting ? "جارٍ تسجيل الطلب..." : "تسجيل الطلب والانتقال للتأكيد"}<ArrowLeftIcon className="w-4 h-4" />
                </button>
                <p className="mt-3 text-center text-[10px] text-muted">هنسجّل طلبك ثم تأكده على واتساب في الخطوة الأخيرة.</p>
              </aside>
            </form>
          </div>
        </article>

        {/* ---------- SLIDE 4: WhatsApp confirmation + shipping table ---------- */}
        <article className="deck-slide" aria-hidden={index !== 3} aria-label="4. التأكيد على واتساب وأسعار الشحن">
          <div className="deck-slide-inner bg-warm">
            <div className="shirto-container pt-14 pb-28 grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-12">
              <div>
                <p className="text-[10px] uppercase tracking-[.22em] text-accent font-extrabold">STEP 04 · CONFIRM ON WHATSAPP</p>
                <h2 className="serif-display font-extrabold text-3xl sm:text-5xl mt-2">{result ? "تم تسجيل طلبك" : "أكّد طلبك على واتساب"}</h2>

                {result ? (
                  <div className="mt-6 bg-white border border-ink/10 p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                      <span className="w-11 h-11 rounded-full bg-ink text-white flex items-center justify-center"><CheckIcon className="w-5 h-5" /></span>
                      <div>
                        <p className="text-[10px] text-muted">رقم الطلب</p>
                        <p className="font-num font-extrabold text-xl" dir="ltr">{result.orderNumber}</p>
                      </div>
                    </div>
                    <div className="mt-5 space-y-2 text-sm">
                      <div className="flex justify-between text-muted"><span>المجموع</span><span className="font-num">{formatEGP(result.subtotal)}</span></div>
                      <div className="flex justify-between text-muted"><span>الشحن ({city})</span><span className="font-num">{formatEGP(result.shipping)}</span></div>
                      <div className="flex justify-between font-extrabold text-base pt-2 border-t border-ink/10"><span>الإجمالي عند الاستلام</span><span className="font-num">{formatEGP(result.total)}</span></div>
                      {result.etaDays && <p className="text-[11px] text-muted pt-1">التوصيل المتوقع خلال {result.etaDays} أيام عمل.</p>}
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-muted leading-7">راجع بياناتك وطلبك، وابعتها لنا على واتساب لنؤكد معك الموعد والعنوان. {cart.length === 0 && "ابدأ باختيار موديل من الخطوة الثانية."}</p>
                )}

                <div className="mt-5 bg-white border border-ink/10 p-4">
                  <p className="text-[10px] uppercase tracking-[.18em] text-muted font-extrabold mb-2">نص رسالة الواتساب</p>
                  <pre className="whitespace-pre-wrap text-[12px] leading-6 font-sans text-ink/85">{result?.whatsappMessage || previewMessage}</pre>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  {whatsappHref ? (
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 !bg-[#1f7a4d] !border-[#1f7a4d] hover:!bg-[#176a42]">
                      <WhatsAppIcon className="w-5 h-5" />{result ? "أكّد الطلب على واتساب" : "ابعت الطلب على واتساب"}
                    </a>
                  ) : (
                    <div className="flex-1 bg-white border border-dashed border-ink/20 p-4 text-xs text-muted leading-6">
                      رقم الواتساب لسه ما اتضافش. صاحب المتجر يقدر يضيفه من <Link href="/admin" className="underline text-accent">إعدادات المتجر</Link> وهيظهر هنا زر التأكيد تلقائيًا.
                    </div>
                  )}
                  {!result && <button type="button" onClick={() => goTo(2)} className="btn-secondary">تعديل البيانات</button>}
                  {result && <button type="button" onClick={() => { setResult(null); goTo(1); }} className="btn-secondary">طلب جديد</button>}
                </div>
                {settings.phone && <p className="mt-4 text-xs text-muted">أو اتصل بنا: <a href={`tel:${settings.phone.replace(/\s/g, "")}`} dir="ltr" className="font-num font-bold text-ink">{settings.phone}</a></p>}
              </div>

              <div>
                <div className="flex items-end justify-between mb-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[.22em] text-accent font-extrabold">SHIPPING RATES</p>
                    <h3 className="serif-display font-extrabold text-2xl sm:text-3xl mt-1">أسعار الشحن للمحافظات</h3>
                  </div>
                </div>
                <div className="bg-white border border-ink/10 max-h-[460px] overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-paper">
                      <tr className="text-right text-[10px] uppercase tracking-[.12em] text-muted">
                        <th className="px-4 py-3 font-extrabold">المحافظة</th>
                        <th className="px-4 py-3 font-extrabold">الشحن</th>
                        <th className="px-4 py-3 font-extrabold">المدة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {zones.map((zone) => (
                        <tr key={zone.id} className={`border-t border-ink/5 ${zone.governorate === city ? "bg-warm" : ""}`}>
                          <td className="px-4 py-2.5 font-bold">{zone.governorate}{zone.governorate === city && <span className="mr-2 text-[9px] text-accent">محافظتك</span>}</td>
                          <td className="px-4 py-2.5 font-num font-extrabold" dir="ltr">{formatEGP(zone.fee)}</td>
                          <td className="px-4 py-2.5 text-muted font-num">{zone.etaDays} أيام</td>
                        </tr>
                      ))}
                      {zones.length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-muted">لم تُضف أسعار الشحن بعد.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-[10px] text-muted leading-5">الأسعار بالجنيه المصري وتُدفع مع قيمة الطلب عند الاستلام. المدة تقديرية بأيام العمل.</p>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
