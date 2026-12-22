"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/context/shop-context";
import { ArrowLeftIcon, BagIcon, CheckIcon, CloseIcon, MinusIcon, PlusIcon, TruckIcon, WhatsAppIcon } from "./brand-icons";
import { DEFAULT_SHIPPING_ZONES, formatEGP, type ShippingZone } from "@/lib/constants";

const FALLBACK_ZONES: ShippingZone[] = DEFAULT_SHIPPING_ZONES.map((zone, index) => ({ id: index + 1, active: true, sortOrder: index + 1, ...zone }));

export default function CartDrawer() {
  const { settings, cart, cartCount, cartSubtotal, cartOpen, closeCart, checkoutStep, setCheckoutStep, updateQty, removeFromCart, clearCart } = useShop();
  const [zones, setZones] = useState<ShippingZone[]>(FALLBACK_ZONES);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(FALLBACK_ZONES[0]?.governorate || "");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ orderNumber: string; total: number; whatsappUrl: string | null } | null>(null);
  useEffect(() => {
    if (!cartOpen) return;
    fetch("/api/shipping", { cache: "no-store" }).then((response) => response.json()).then((data) => {
      if (data.ok && Array.isArray(data.zones) && data.zones.length) {
        setZones(data.zones);
        setCity((current) => (data.zones.some((zone: ShippingZone) => zone.governorate === current) ? current : data.zones[0].governorate));
      }
    }).catch(() => {});
  }, [cartOpen]);
  const activeZone = zones.find((zone) => zone.governorate === city);
  const zoneFee = activeZone ? activeZone.fee : settings.shippingFee;
  const shipping = zoneFee;
  const total = cartSubtotal + (cart.length ? shipping : 0);

  async function submitOrder(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerName: name, phone, city, address, notes, items: cart.map((item) => ({ slug: item.slug, size: item.size, color: item.color, qty: item.qty })) }) });
      const data = await response.json();
      if (!response.ok || !data.ok) setError(data.message || "تعذر تسجيل الطلب، حاول مرة أخرى.");
      else { setResult({ orderNumber: data.orderNumber, total: data.total, whatsappUrl: data.whatsappUrl }); clearCart(); setCheckoutStep("success"); }
    } catch { setError("تأكد من اتصال الإنترنت وحاول مرة أخرى."); }
    finally { setLoading(false); }
  }

  return <AnimatePresence>{cartOpen && <>
    <motion.button aria-label="إغلاق الحقيبة" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeCart} className="fixed inset-0 z-50 bg-ink/45 cursor-default"/>
    <motion.aside role="dialog" aria-modal="true" aria-label="حقيبة التسوق" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 300, damping: 32 }} className="fixed top-0 bottom-0 left-0 z-[51] flex w-full max-w-[440px] flex-col border-r border-ink/10 bg-paper shadow-2xl">
      <div className="flex items-center justify-between border-b border-ink/10 px-5 py-5"><div className="flex items-center gap-3"><BagIcon className="w-5 h-5"/><h2 className="font-extrabold text-lg">{checkoutStep === "checkout" ? "بيانات التوصيل" : checkoutStep === "success" ? "تم استلام طلبك" : "حقيبة التسوق"}</h2>{checkoutStep === "bag" && <span className="font-num text-[11px] text-muted">({cartCount})</span>}</div><button type="button" onClick={closeCart} aria-label="إغلاق" className="w-9 h-9 rounded-full border border-ink/15 flex items-center justify-center hover:bg-warm"><CloseIcon className="w-4 h-4"/></button></div>

      {checkoutStep === "bag" && <>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? <div className="h-full min-h-[330px] flex flex-col items-center justify-center text-center"><span className="w-16 h-16 rounded-full bg-warm flex items-center justify-center"><BagIcon className="w-7 h-7"/></span><h3 className="mt-5 font-extrabold text-lg">حقيبتك لسه فاضية</h3><p className="mt-2 max-w-[250px] text-sm text-muted leading-6">اختار قطعة من التشكيلة، وإحنا نجهزها لك بكل عناية.</p><Link href="/shop" onClick={closeCart} className="btn-primary mt-6">اكتشف التشكيلة<ArrowLeftIcon className="w-4 h-4"/></Link></div> : cart.map((item) => <div key={item.key} className="flex gap-3 border-b border-ink/10 pb-4"><Link href={`/product/${item.slug}`} onClick={closeCart} className="w-[76px] h-[92px] bg-warm shrink-0"><img src={item.image || "/images/shirto-editorial-man.jpg"} alt={item.name} className="w-full h-full object-cover"/></Link><div className="flex-1 min-w-0"><div className="flex justify-between gap-2"><Link href={`/product/${item.slug}`} onClick={closeCart} className="font-bold text-sm line-clamp-2">{item.name}</Link><button onClick={() => removeFromCart(item.key)} aria-label="إزالة المنتج" className="text-muted hover:text-accent"><CloseIcon className="w-4 h-4"/></button></div><p className="mt-1 text-[11px] text-muted">{item.size ? `المقاس ${item.size}` : "مقاس موحّد"}{item.color ? ` · ${item.color}` : ""}</p><div className="mt-3 flex items-center justify-between"><div className="flex items-center border border-ink/15 rounded-full h-8" dir="ltr"><button type="button" onClick={() => updateQty(item.key, -1)} aria-label="تقليل الكمية" className="w-8 h-7 flex items-center justify-center"><MinusIcon className="w-3 h-3"/></button><span className="font-num text-xs font-bold w-5 text-center">{item.qty}</span><button type="button" onClick={() => updateQty(item.key, 1)} aria-label="زيادة الكمية" className="w-8 h-7 flex items-center justify-center"><PlusIcon className="w-3 h-3"/></button></div><span className="font-num text-sm font-extrabold">{formatEGP(item.price * item.qty)}</span></div></div></div>)}
        </div>
        {cart.length > 0 && <div className="border-t border-ink/10 p-5 bg-white"><div className="space-y-2 text-sm"><div className="flex justify-between text-muted"><span>المجموع</span><span className="font-num">{formatEGP(cartSubtotal)}</span></div><div className="flex justify-between text-muted"><span>الشحن</span><span>{formatEGP(shipping)}</span></div><div className="flex justify-between font-extrabold text-base pt-2 border-t border-ink/10 mt-3"><span>الإجمالي</span><span className="font-num">{formatEGP(total)}</span></div></div><button type="button" onClick={() => setCheckoutStep("checkout")} className="btn-primary mt-5 w-full">إتمام الطلب<ArrowLeftIcon className="w-4 h-4"/></button><p className="mt-3 text-center text-[10px] text-muted">الدفع عند الاستلام · بياناتك في أمان</p></div>}
      </>}

      {checkoutStep === "checkout" && <form onSubmit={submitOrder} className="flex-1 overflow-y-auto flex flex-col"><div className="p-5 flex-1 space-y-4"><button type="button" onClick={() => setCheckoutStep("bag")} className="text-xs text-muted underline underline-offset-4">← العودة إلى الحقيبة</button><p className="text-sm text-muted leading-6">اكتب بيانات التوصيل وسنتواصل معك لتأكيد الطلب.</p><label className="block text-xs font-bold">الاسم بالكامل *<input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} className="input-clean mt-1.5" placeholder="الاسم كما تحب أن نناديك"/></label><label className="block text-xs font-bold">رقم الموبايل *<input required type="tel" minLength={8} dir="ltr" value={phone} onChange={(event) => setPhone(event.target.value)} className="input-clean mt-1.5 text-left font-num" placeholder="01xxxxxxxxx"/></label><label className="block text-xs font-bold">المحافظة *<select value={city} onChange={(event) => setCity(event.target.value)} className="input-clean mt-1.5">{zones.map((zone) => <option key={zone.id} value={zone.governorate}>{zone.governorate} — شحن {zone.fee} {settings.currency}</option>)}</select></label><label className="block text-xs font-bold">العنوان بالتفصيل *<textarea required minLength={5} rows={3} value={address} onChange={(event) => setAddress(event.target.value)} className="input-clean mt-1.5 resize-y" placeholder="اسم الشارع، رقم العمارة والدور، علامة مميزة"/></label><label className="block text-xs font-bold">ملاحظات إضافية<textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} className="input-clean mt-1.5 resize-y" placeholder="اختياري"/></label>{error && <p className="text-xs text-accent font-bold bg-[#8d4b4214] p-3">{error}</p>}</div><div className="p-5 border-t border-ink/10 bg-white"><div className="flex justify-between text-sm font-extrabold mb-4"><span>الإجمالي عند الاستلام</span><span className="font-num">{formatEGP(total)}</span></div><button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">{loading ? "جارٍ تسجيل الطلب..." : "تأكيد الطلب"}</button></div></form>}

      {checkoutStep === "success" && result && <div className="flex-1 flex flex-col justify-center items-center text-center p-7"><div className="w-16 h-16 rounded-full bg-ink text-white flex items-center justify-center"><CheckIcon className="w-7 h-7"/></div><h3 className="mt-6 serif-display font-extrabold text-3xl">شكرًا لثقتك بـ Shirto</h3><p className="mt-3 text-sm text-muted leading-6 max-w-xs">استلمنا طلبك وسنتواصل معك قريبًا لتأكيده.</p><p className="mt-6 text-[10px] text-muted">رقم الطلب</p><p className="font-num font-extrabold text-2xl mt-1" dir="ltr">{result.orderNumber}</p><div className="mt-6 bg-warm px-5 py-3 text-sm font-bold">الإجمالي: <span className="font-num">{formatEGP(result.total)}</span></div>{result.whatsappUrl && <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-7 btn-primary"><WhatsAppIcon className="w-4 h-4"/>أكّد الطلب على واتساب</a>}<button type="button" onClick={() => { closeCart(); setCheckoutStep("bag"); }} className="mt-5 text-xs underline underline-offset-4 text-muted">العودة للمتجر</button></div>}
    </motion.aside>
  </>}</AnimatePresence>;
}
