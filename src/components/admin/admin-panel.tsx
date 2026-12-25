"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@/lib/products-data";
import { CATEGORIES, COMMON_SIZES, DEFAULT_SETTINGS, formatEGP, type ColorSwatch, type ShippingZone, type StoreSettings } from "@/lib/constants";
import { BrandLogo } from "@/components/brand-logo";
import { ArrowLeftIcon, ArrowUpRightIcon, BagIcon, CheckIcon, CloseIcon, FabricIcon, HeartIcon, MenuIcon, PlusIcon, ShieldIcon, TruckIcon } from "@/components/brand-icons";

type Section = "overview" | "products" | "orders" | "messages" | "shipping" | "settings";
type AdminOrder = { id: number; orderNumber: string; customerName: string; phone: string; city: string; address: string; notes: string | null; items: { name: string; qty: number; price: number; size: string; color: string }[]; total: number; status: string; createdAt: string | Date };
type AdminMessage = { id: number; reference: string; name: string; phone: string; topic: string; message: string; createdAt: string | Date };
type Stats = { products: number; orders: number; messages: number; revenue: number };
type EditorData = { id?: number; name: string; slug: string; category: string; price: string; oldPrice: string; stock: string; sizes: string[]; colors: ColorSwatch[]; variantStock?: Record<string, number>; images: string[]; description: string; material: string; care: string; fitNote: string; badge: string; featured: boolean; isNew: boolean; bestSeller: boolean };

const emptyEditor = (): EditorData => ({ name: "", slug: "", category: "men", price: "", oldPrice: "", stock: "1", sizes: ["S","M","L","XL"], colors: [], variantStock: {}, images: [], description: "", material: "", care: "", fitNote: "", badge: "", featured: false, isNew: false, bestSeller: false });
const NAV: { key: Section; label: string; icon: typeof BagIcon }[] = [
  { key: "overview", label: "نظرة عامة", icon: FabricIcon },
  { key: "products", label: "الموديلات", icon: BagIcon },
  { key: "orders", label: "الطلبات", icon: TruckIcon },
  { key: "messages", label: "الرسائل", icon: HeartIcon },
  { key: "shipping", label: "أسعار الشحن", icon: TruckIcon },
  { key: "settings", label: "إعدادات المتجر", icon: ShieldIcon },
];
const STATUS_LABELS: Record<string, string> = { pending: "جديد", confirmed: "تم التأكيد", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي" };

function FormField({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block"><span className="flex items-center justify-between text-xs font-extrabold mb-1.5">{label}{hint && <span className="text-[10px] text-muted font-normal">{hint}</span>}</span>{children}</label>;
}

function ProductEditor({
  initial,
  onClose,
  onSaved,
}: {
  initial: EditorData;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState<EditorData>(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const update = <K extends keyof EditorData>(key: K, value: EditorData[K]) => setForm((previous) => ({ ...previous, [key]: value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      let images = [...form.images];
      if (files.length) {
        const data = new FormData();
        files.forEach((file) => data.append("files", file));
        const upload = await fetch("/api/admin/upload", { method: "POST", body: data });
        const uploaded = await upload.json();
        if (!upload.ok || !uploaded.ok) throw new Error(uploaded.message || "تعذّر رفع الصور.");
        images = [...images, ...uploaded.urls].slice(0, 8);
      }
      const slug = form.slug.trim() || `model-${Date.now()}`;
      const payload = { ...form, slug, price: Number(form.price), oldPrice: form.oldPrice ? Number(form.oldPrice) : null, stock: Number(form.stock), images };
      const response = await fetch(form.id ? `/api/admin/products/${form.id}` : "/api/admin/products", { method: form.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || "تعذّر حفظ الموديل.");
      onSaved(form.id ? "تم تحديث الموديل بنجاح." : "تمت إضافة الموديل للمتجر.");
    } catch (exception) { setError(exception instanceof Error ? exception.message : "تعذّر حفظ البيانات."); }
    finally { setSaving(false); }
  }

  return <div className="fixed inset-0 z-[80] bg-ink/40 flex justify-end" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 280, damping: 30 }} className="w-full max-w-2xl bg-paper h-full overflow-y-auto shadow-2xl">
      <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur border-b border-ink/10 px-5 sm:px-7 py-4 flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[.2em] text-accent font-extrabold">PRODUCT EDITOR</p><h2 className="font-extrabold text-xl mt-1">{form.id ? "تعديل الموديل" : "إضافة موديل جديد"}</h2></div><button type="button" onClick={onClose} aria-label="إغلاق" className="w-9 h-9 rounded-full border border-ink/15 flex items-center justify-center"><CloseIcon className="w-4 h-4"/></button></div>
      <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="اسم الموديل *"><input required minLength={2} value={form.name} onChange={(event) => update("name", event.target.value)} className="input-clean" placeholder="مثال: قميص كتان كلاسيك"/></FormField>
          <FormField label="التصنيف *"><select value={form.category} onChange={(event) => update("category", event.target.value)} className="input-clean">{CATEGORIES.map((category) => <option key={category.key} value={category.key}>{category.label}</option>)}</select></FormField>
          <FormField label="السعر (جنيه) *"><input required type="number" min="0" step="1" value={form.price} onChange={(event) => update("price", event.target.value)} className="input-clean font-num" placeholder="850"/></FormField>
          <FormField label="السعر قبل الخصم" hint="اختياري"><input type="number" min="0" step="1" value={form.oldPrice} onChange={(event) => update("oldPrice", event.target.value)} className="input-clean font-num" placeholder="1,050"/></FormField>
          <FormField label="الكمية المتاحة *"><input required type="number" min="0" step="1" value={form.stock} onChange={(event) => update("stock", event.target.value)} className="input-clean font-num"/></FormField>
          <FormField label="شارة صغيرة" hint="اختياري"><select value={form.badge} onChange={(event) => update("badge", event.target.value)} className="input-clean"><option value="">بدون شارة</option><option value="جديد">جديد</option><option value="الأكثر طلبًا">الأكثر طلبًا</option><option value="خصم">خصم</option><option value="كمية محدودة">كمية محدودة</option></select></FormField>
        </div>
        <FormField label="رابط الموديل (بالإنجليزية)" hint="اتركه فارغًا للتوليد تلقائيًا"><input value={form.slug} onChange={(event) => update("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} className="input-clean font-num text-left" dir="ltr" placeholder="classic-linen-shirt"/></FormField>
        <FormField label="وصف الموديل"><textarea rows={3} value={form.description} onChange={(event) => update("description", event.target.value)} className="input-clean resize-y" placeholder="اكتب وصفًا واضحًا يشرح تفاصيل الموديل..."/></FormField>

        <div className="border-t border-ink/10 pt-5"><div className="flex items-center justify-between mb-3"><div><h3 className="text-sm font-extrabold">صور الموديل</h3><p className="text-[10px] text-muted mt-1">JPG أو PNG أو WebP — حتى 7MB للصورة</p></div><button type="button" onClick={() => fileInput.current?.click()} className="btn-secondary min-h-9 px-3 py-1.5 text-[11px]">اختار صورًا</button></div><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => setFiles(Array.from(event.target.files || []).slice(0, 8 - form.images.length))} className="hidden"/><div className="grid grid-cols-3 sm:grid-cols-4 gap-2">{form.images.map((src,index)=><div key={`${src}-${index}`} className="relative aspect-[.8] bg-warm"><img src={src} alt="صورة الموديل" className="w-full h-full object-cover"/><button type="button" onClick={()=>update("images",form.images.filter((_,i)=>i!==index))} aria-label="حذف الصورة" className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center"><CloseIcon className="w-3 h-3"/></button></div>)}{files.map((file,index)=><div key={`${file.name}-${index}`} className="relative aspect-[.8] bg-warm"><img src={URL.createObjectURL(file)} alt="معاينة الصورة" className="w-full h-full object-cover"/><button type="button" onClick={()=>setFiles(files.filter((_,i)=>i!==index))} aria-label="حذف الصورة" className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center"><CloseIcon className="w-3 h-3"/></button><span className="absolute bottom-1 right-1 bg-white/90 px-1.5 text-[9px]">جديدة</span></div>)}</div></div>

        <div className="border-t border-ink/10 pt-5"><h3 className="text-sm font-extrabold mb-3">المقاسات المتاحة</h3><div className="flex flex-wrap gap-2">{COMMON_SIZES.map((size)=>{const selected=form.sizes.includes(size);return <button key={size} type="button" onClick={()=>update("sizes",selected?form.sizes.filter((value)=>value!==size):[...form.sizes,size])} className={`min-w-11 h-9 px-2 border text-xs font-num font-bold ${selected?"bg-ink text-white border-ink":"border-ink/15"}`}>{size}</button>})}<button type="button" onClick={()=>update("sizes",form.sizes.includes("ONE SIZE")?form.sizes.filter((value)=>value!=="ONE SIZE"):[...form.sizes,"ONE SIZE"])} className={`h-9 px-3 border text-[10px] font-bold ${form.sizes.includes("ONE SIZE")?"bg-ink text-white border-ink":"border-ink/15"}`}>مقاس واحد</button></div></div>

        <div className="border-t border-ink/10 pt-5"><div className="flex justify-between items-center mb-3"><div><h3 className="text-sm font-extrabold">الألوان</h3><p className="text-[10px] text-muted mt-1">اختياري — أضف اسم اللون ودرجته</p></div><button type="button" onClick={()=>update("colors",[...form.colors,{name:"لون جديد",hex:"#777777"}])} className="text-[11px] font-extrabold flex items-center gap-1"><PlusIcon className="w-3.5 h-3.5"/>إضافة لون</button></div>{form.colors.length>0&&<div className="space-y-2">{form.colors.map((color,index)=><div key={`${index}-${color.hex}`} className="flex items-center gap-2"><input aria-label="لون" type="color" value={color.hex} onChange={(event)=>update("colors",form.colors.map((item,i)=>i===index?{...item,hex:event.target.value}:item))} className="w-10 h-10 p-1 border border-ink/10 bg-white"/><input aria-label="اسم اللون" value={color.name} onChange={(event)=>update("colors",form.colors.map((item,i)=>i===index?{...item,name:event.target.value}:item))} className="input-clean flex-1" placeholder="أسود"/><button type="button" onClick={()=>update("colors",form.colors.filter((_,i)=>i!==index))} className="w-9 h-9 text-muted flex items-center justify-center"><CloseIcon className="w-4 h-4"/></button></div>)}</div>}</div>

        <div className="grid sm:grid-cols-2 gap-4 border-t border-ink/10 pt-5"><FormField label="الخامة"><input value={form.material} onChange={(event)=>update("material",event.target.value)} className="input-clean" placeholder="قطن 100%"/></FormField><FormField label="ملاحظة المقاس"><input value={form.fitNote} onChange={(event)=>update("fitNote",event.target.value)} className="input-clean" placeholder="القصة واسعة، اختر مقاسك المعتاد"/></FormField><FormField label="تعليمات العناية"><input value={form.care} onChange={(event)=>update("care",event.target.value)} className="input-clean" placeholder="غسيل على درجة حرارة منخفضة"/></FormField></div>

        <div className="border-t border-ink/10 pt-5 flex flex-wrap gap-x-6 gap-y-3">{[{key:"featured",label:"عرض في الصفحة الرئيسية"},{key:"isNew",label:"موديل جديد"},{key:"bestSeller",label:"الأكثر طلبًا"}].map(({key,label})=><label key={key} className="flex items-center gap-2 text-xs font-bold cursor-pointer"><input type="checkbox" checked={form[key as "featured"|"isNew"|"bestSeller"]} onChange={(event)=>update(key as "featured"|"isNew"|"bestSeller",event.target.checked)} className="accent-ink w-4 h-4"/>{label}</label>)}</div>

        {error&&<p className="bg-[#8d4b4214] text-accent text-xs p-3 font-bold">{error}</p>}
        <div className="border-t border-ink/10 pt-5 space-y-3">
  <h3 className="text-sm font-extrabold">مخزون كل لون ومقاس</h3>
  {(form.colors ?? []).map((color: any) => {
    const colorKey = typeof color === "string" ? color : (color?.name ?? color?.label ?? color?.slug ?? "color");
    return (
      <div key={colorKey} className="space-y-2 border-t border-ink/10 pt-3">
        <p className="text-xs font-bold">{colorKey}</p>
        <div className="flex flex-wrap gap-2">
          {(form.sizes ?? []).map((size: string) => {
            const key = `${colorKey}__${size}`;
            const val = form.variantStock?.[key] ?? 0;
            return (
              <label key={key} className="flex items-center gap-1.5 text-xs">
                <span>{size}</span>
                <input
                  type="number"
                  min={0}
                  value={val}
                  onChange={(e) => {
                    const qty = Math.max(0, Number(e.target.value) || 0);
                    setForm((prev: any) => ({
                      ...prev,
                      variantStock: { ...(prev.variantStock ?? {}), [key]: qty },
                    }));
                  }}
                  className="w-16 rounded border border-ink/20 px-2 py-1"
                />
              </label>
            );
          })}
        </div>
      </div>
    );
  })}
</div>
        <div className="sticky bottom-0 bg-paper/95 backdrop-blur py-4 border-t border-ink/10 flex gap-3"><button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">{saving?"جارٍ الحفظ...":form.id?"حفظ التعديلات":"إضافة الموديل"}</button><button type="button" onClick={onClose} className="btn-secondary">إلغاء</button></div>
      </form>
    </motion.div>
  </div>;
}

function EditorFromProduct(product: Product): EditorData {
  return { id: product.id, name: product.name, slug: product.slug, category: product.category, price: String(product.price), oldPrice: product.oldPrice ? String(product.oldPrice) : "", stock: String(product.stock), sizes: [...product.sizes], colors: [...product.colors], images: [...product.images], description: product.description, material: product.material, care: product.care, fitNote: product.fitNote, badge: product.badge || "", featured: product.featured, isNew: product.isNew, bestSeller: product.bestSeller };
}

export default function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authName, setAuthName] = useState("admin");
  const [authPassword, setAuthPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);
  const [section, setSection] = useState<Section>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<Stats>({ products: 0, orders: 0, messages: 0, revenue: 0 });
  const [ordersList, setOrdersList] = useState<AdminOrder[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [editor, setEditor] = useState<EditorData | null>(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [zonesBusy, setZonesBusy] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = (message: string) => { setNotice(message); if (noticeTimer.current) clearTimeout(noticeTimer.current); noticeTimer.current = setTimeout(() => setNotice(""), 3600); };

  const refresh = useCallback(async () => {
    const [productsResponse, overviewResponse, settingsResponse, ordersResponse, messagesResponse, zonesResponse] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }), fetch("/api/admin/overview", { cache: "no-store" }), fetch("/api/admin/settings", { cache: "no-store" }), fetch("/api/admin/orders", { cache: "no-store" }), fetch("/api/admin/messages", { cache: "no-store" }), fetch("/api/admin/shipping", { cache: "no-store" }),
    ]);
    const [productsData, overviewData, settingsData, ordersData, messagesData, zonesData] = await Promise.all([productsResponse.json(), overviewResponse.json(), settingsResponse.json(), ordersResponse.json(), messagesResponse.json(), zonesResponse.json()]);
    if (productsData.ok) setProducts(productsData.products);
    if (overviewData.ok) setStats({ products: overviewData.products, orders: overviewData.orders, messages: overviewData.messages, revenue: overviewData.revenue });
    if (settingsData.ok) setSettings(settingsData.settings);
    if (ordersData.ok) setOrdersList(ordersData.orders);
    if (messagesData.ok) setMessages(messagesData.messages);
    if (zonesData.ok) setZones(zonesData.zones);
  }, []);

  async function saveZones(event: FormEvent) {
    event.preventDefault(); setZonesBusy(true);
    try {
      const response = await fetch("/api/admin/shipping", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ zones }) });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "تعذّر حفظ أسعار الشحن.");
      setZones(data.zones); notify("تم حفظ أسعار الشحن للمحافظات.");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر حفظ أسعار الشحن."); }
    finally { setZonesBusy(false); }
  }

  async function deleteZone(zone: ShippingZone) {
    if (zone.id <= 0) { setZones((previous) => previous.filter((item) => item !== zone)); return; }
    if (!window.confirm(`حذف ${zone.governorate} من قائمة الشحن؟`)) return;
    const response = await fetch(`/api/admin/shipping?id=${zone.id}`, { method: "DELETE" });
    const data = await response.json();
    if (data.ok) { setZones(data.zones); notify("تم حذف المحافظة."); } else notify(data.message || "تعذّر الحذف.");
  }

  const updateZone = (target: ShippingZone, patch: Partial<ShippingZone>) => setZones((previous) => previous.map((item) => (item === target ? { ...item, ...patch } : item)));

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" }).then((response) => response.json()).then(async (data) => {
      setNeedsSetup(Boolean(data.needsSetup));
      setAuthenticated(Boolean(data.authenticated));
      if (data.authenticated) await refresh();
    }).catch(() => setAuthError("تعذّر الاتصال بالمتجر.")).finally(() => setLoading(false));
  }, [refresh]);

  async function submitAuth(event: FormEvent) {
    event.preventDefault(); setAuthError("");
    if (needsSetup && authPassword !== confirmPassword) { setAuthError("كلمتا السر غير متطابقتين."); return; }
    if (needsSetup && authPassword.length < 10) { setAuthError("كلمة السر لازم تكون 10 أحرف على الأقل."); return; }
    setBusy(true);
    try {
     "use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@/lib/products-data";
import { CATEGORIES, COMMON_SIZES, DEFAULT_SETTINGS, formatEGP, type ColorSwatch, type ShippingZone, type StoreSettings } from "@/lib/constants";
import { BrandLogo } from "@/components/brand-logo";
import { ArrowLeftIcon, ArrowUpRightIcon, BagIcon, CloseIcon, FabricIcon, HeartIcon, MenuIcon, PlusIcon, ShieldIcon, TruckIcon } from "@/components/brand-icons";

type Section = "overview" | "products" | "orders" | "messages" | "shipping" | "settings";
type AdminOrder = { id: number; orderNumber: string; customerName: string; phone: string; city: string; address: string; notes: string | null; items: { name: string; qty: number; price: number; size: string; color: string }[]; total: number; status: string; createdAt: string | Date };
type AdminMessage = { id: number; reference: string; name: string; phone: string; topic: string; message: string; createdAt: string | Date };
type Stats = { products: number; orders: number; messages: number; revenue: number };
type EditorData = { id?: number; name: string; slug: string; category: string; price: string; oldPrice: string; stock: string; sizes: string[]; colors: ColorSwatch[]; variantStock?: Record<string, number>; images: string[]; description: string; material: string; care: string; fitNote: string; badge: string; featured: boolean; isNew: boolean; bestSeller: boolean };

const emptyEditor = (): EditorData => ({ name: "", slug: "", category: "men", price: "", oldPrice: "", stock: "1", sizes: ["S","M","L","XL"], colors: [], variantStock: {}, images: [], description: "", material: "", care: "", fitNote: "", badge: "", featured: false, isNew: false, bestSeller: false });
const NAV: { key: Section; label: string; icon: typeof BagIcon }[] = [
  { key: "overview", label: "نظرة عامة", icon: FabricIcon },
  { key: "products", label: "الموديلات", icon: BagIcon },
  { key: "orders", label: "الطلبات", icon: TruckIcon },
  { key: "messages", label: "الرسائل", icon: HeartIcon },
  { key: "shipping", label: "أسعار الشحن", icon: TruckIcon },
  { key: "settings", label: "إعدادات المتجر", icon: ShieldIcon },
];
const STATUS_LABELS: Record<string, string> = { pending: "جديد", confirmed: "تم التأكيد", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي" };

function FormField({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block"><span className="flex items-center justify-between text-xs font-extrabold mb-1.5">{label}{hint && <span className="text-[10px] text-muted font-normal">{hint}</span>}</span>{children}</label>;
}

function ProductEditor({
  initial,
  onClose,
  onSaved,
}: {
  initial: EditorData;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState<EditorData>(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const update = <K extends keyof EditorData>(key: K, value: EditorData[K]) => setForm((previous) => ({ ...previous, [key]: value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      let images = [...form.images];
      if (files.length) {
        const data = new FormData();
        files.forEach((file) => data.append("files", file));
        const upload = await fetch("/api/admin/upload", { method: "POST", body: data });
        const uploaded = await upload.json();
        if (!upload.ok || !uploaded.ok) throw new Error(uploaded.message || "تعذّر رفع الصور.");
        images = [...images, ...uploaded.urls].slice(0, 8);
      }
      const slug = form.slug.trim() || `model-${Date.now()}`;
      const payload = {
        ...form,
        slug,
        price: Number(form.price),
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        stock: Number(form.stock),
        variantStock: form.variantStock ?? {},
        images,
      };
      const response = await fetch(form.id ? `/api/admin/products/${form.id}` : "/api/admin/products", { method: form.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || "تعذّر حفظ الموديل.");
      onSaved(form.id ? "تم تحديث الموديل بنجاح." : "تمت إضافة الموديل للمتجر.");
    } catch (exception) { setError(exception instanceof Error ? exception.message : "تعذّر حفظ البيانات."); }
    finally { setSaving(false); }
  }
    return <div className="fixed inset-0 z-[80] bg-ink/40 flex justify-end" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 280, damping: 30 }} className="w-full max-w-2xl bg-paper h-full overflow-y-auto shadow-2xl">
      <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur border-b border-ink/10 px-5 sm:px-7 py-4 flex items-center justify-between"><div><p className="text-[10px] uppercase tracking-[.2em] text-accent font-extrabold">PRODUCT EDITOR</p><h2 className="font-extrabold text-xl mt-1">{form.id ? "تعديل الموديل" : "إضافة موديل جديد"}</h2></div><button type="button" onClick={onClose} aria-label="إغلاق" className="w-9 h-9 rounded-full border border-ink/15 flex items-center justify-center"><CloseIcon className="w-4 h-4"/></button></div>
      <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="اسم الموديل *"><input required minLength={2} value={form.name} onChange={(event) => update("name", event.target.value)} className="input-clean" placeholder="مثال: قميص كتان كلاسيك"/></FormField>
          <FormField label="التصنيف *"><select value={form.category} onChange={(event) => update("category", event.target.value)} className="input-clean">{CATEGORIES.map((category) => <option key={category.key} value={category.key}>{category.label}</option>)}</select></FormField>
          <FormField label="السعر (جنيه) *"><input required type="number" min="0" step="1" value={form.price} onChange={(event) => update("price", event.target.value)} className="input-clean font-num" placeholder="850"/></FormField>
          <FormField label="السعر قبل الخصم" hint="اختياري"><input type="number" min="0" step="1" value={form.oldPrice} onChange={(event) => update("oldPrice", event.target.value)} className="input-clean font-num" placeholder="1,050"/></FormField>
          <FormField label="الكمية المتاحة *"><input required type="number" min="0" step="1" value={form.stock} onChange={(event) => update("stock", event.target.value)} className="input-clean font-num"/></FormField>
          <FormField label="شارة صغيرة" hint="اختياري"><select value={form.badge} onChange={(event) => update("badge", event.target.value)} className="input-clean"><option value="">بدون شارة</option><option value="جديد">جديد</option><option value="الأكثر طلبًا">الأكثر طلبًا</option><option value="خصم">خصم</option><option value="كمية محدودة">كمية محدودة</option></select></FormField>
        </div>
        <FormField label="رابط الموديل (بالإنجليزية)" hint="اتركه فارغًا للتوليد تلقائيًا"><input value={form.slug} onChange={(event) => update("slug", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} className="input-clean font-num text-left" dir="ltr" placeholder="classic-linen-shirt"/></FormField>
        <FormField label="وصف الموديل"><textarea rows={3} value={form.description} onChange={(event) => update("description", event.target.value)} className="input-clean resize-y" placeholder="اكتب وصفًا واضحًا يشرح تفاصيل الموديل..."/></FormField>

        <div className="border-t border-ink/10 pt-5"><div className="flex items-center justify-between mb-3"><div><h3 className="text-sm font-extrabold">صور الموديل</h3><p className="text-[10px] text-muted mt-1">JPG أو PNG أو WebP — حتى 7MB للصورة</p></div><button type="button" onClick={() => fileInput.current?.click()} className="btn-secondary min-h-9 px-3 py-1.5 text-[11px]">اختار صورًا</button></div><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => setFiles(Array.from(event.target.files || []).slice(0, 8 - form.images.length))} className="hidden"/><div className="grid grid-cols-3 sm:grid-cols-4 gap-2">{form.images.map((src,index)=><div key={`${src}-${index}`} className="relative aspect-[.8] bg-warm"><img src={src} alt="صورة الموديل" className="w-full h-full object-cover"/><button type="button" onClick={()=>update("images",form.images.filter((_,i)=>i!==index))} aria-label="حذف الصورة" className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center"><CloseIcon className="w-3 h-3"/></button></div>)}{files.map((file,index)=><div key={`${file.name}-${index}`} className="relative aspect-[.8] bg-warm"><img src={URL.createObjectURL(file)} alt="معاينة الصورة" className="w-full h-full object-cover"/><button type="button" onClick={()=>setFiles(files.filter((_,i)=>i!==index))} aria-label="حذف الصورة" className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center"><CloseIcon className="w-3 h-3"/></button><span className="absolute bottom-1 right-1 bg-white/90 px-1.5 text-[9px]">جديدة</span></div>)}</div></div>

        <div className="border-t border-ink/10 pt-5"><h3 className="text-sm font-extrabold mb-3">المقاسات المتاحة</h3><div className="flex flex-wrap gap-2">{COMMON_SIZES.map((size)=>{const selected=form.sizes.includes(size);return <button key={size} type="button" onClick={()=>update("sizes",selected?form.sizes.filter((value)=>value!==size):[...form.sizes,size])} className={`min-w-11 h-9 px-2 border text-xs font-num font-bold ${selected?"bg-ink text-white border-ink":"border-ink/15"}`}>{size}</button>})}<button type="button" onClick={()=>update("sizes",form.sizes.includes("ONE SIZE")?form.sizes.filter((value)=>value!=="ONE SIZE"):[...form.sizes,"ONE SIZE"])} className={`h-9 px-3 border text-[10px] font-bold ${form.sizes.includes("ONE SIZE")?"bg-ink text-white border-ink":"border-ink/15"}`}>مقاس واحد</button></div></div>

        <div className="border-t border-ink/10 pt-5"><div className="flex justify-between items-center mb-3"><div><h3 className="text-sm font-extrabold">الألوان</h3><p className="text-[10px] text-muted mt-1">اختياري — أضف اسم اللون ودرجته</p></div><button type="button" onClick={()=>update("colors",[...form.colors,{name:"لون جديد",hex:"#777777"}])} className="text-[11px] font-extrabold flex items-center gap-1"><PlusIcon className="w-3.5 h-3.5"/>إضافة لون</button></div>{form.colors.length>0&&<div className="space-y-2">{form.colors.map((color,index)=><div key={`${index}-${color.hex}`} className="flex items-center gap-2"><input aria-label="لون" type="color" value={color.hex} onChange={(event)=>update("colors",form.colors.map((item,i)=>i===index?{...item,hex:event.target.value}:item))} className="w-10 h-10 p-1 border border-ink/10 bg-white"/><input aria-label="اسم اللون" value={color.name} onChange={(event)=>update("colors",form.colors.map((item,i)=>i===index?{...item,name:event.target.value}:item))} className="input-clean flex-1" placeholder="أسود"/><button type="button" onClick={()=>update("colors",form.colors.filter((_,i)=>i!==index))} className="w-9 h-9 text-muted flex items-center justify-center"><CloseIcon className="w-4 h-4"/></button></div>)}</div>}</div>

        <div className="grid sm:grid-cols-2 gap-4 border-t border-ink/10 pt-5"><FormField label="الخامة"><input value={form.material} onChange={(event)=>update("material",event.target.value)} className="input-clean" placeholder="قطن 100%"/></FormField><FormField label="ملاحظة المقاس"><input value={form.fitNote} onChange={(event)=>update("fitNote",event.target.value)} className="input-clean" placeholder="القصة واسعة، اختر مقاسك المعتاد"/></FormField><FormField label="تعليمات العناية"><input value={form.care} onChange={(event)=>update("care",event.target.value)} className="input-clean" placeholder="غسيل على درجة حرارة منخفضة"/></FormField></div>

        <div className="border-t border-ink/10 pt-5 flex flex-wrap gap-x-6 gap-y-3">{[{key:"featured",label:"عرض في الصفحة الرئيسية"},{key:"isNew",label:"موديل جديد"},{key:"bestSeller",label:"الأكثر طلبًا"}].map(({key,label})=><label key={key} className="flex items-center gap-2 text-xs font-bold cursor-pointer"><input type="checkbox" checked={form[key as "featured"|"isNew"|"bestSeller"]} onChange={(event)=>update(key as "featured"|"isNew"|"bestSeller",event.target.checked)} className="accent-ink w-4 h-4"/>{label}</label>)}</div>

        {error&&<p className="bg-[#8d4b4214] text-accent text-xs p-3 font-bold">{error}</p>}
        <div className="border-t border-ink/10 pt-5 space-y-3">
          <h3 className="text-sm font-extrabold">مخزون كل لون ومقاس</h3>
          {(form.colors ?? []).map((color, colorIndex) => {
            const colorKey = (color?.name || color?.hex || `color-${colorIndex}`).trim();
            return (
              <div key={`${colorKey}-${colorIndex}`} className="space-y-2 border-t border-ink/10 pt-3">
                <p className="text-xs font-bold">{colorKey}</p>
                <div className="flex flex-wrap gap-2">
                  {(form.sizes ?? []).map((size) => {
                    const key = `${colorKey}__${size}`;
                    const val = form.variantStock?.[key] ?? "";
                    return (
                      <label key={key} className="flex items-center gap-1.5 text-xs">
                        <span>{size}</span>
                        <input
                          type="number"
                          min={0}
                          value={val}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              variantStock: {
                                ...(prev.variantStock ?? {}),
                                [key]: raw === "" ? 0 : Math.max(0, Number(raw) || 0),
                              },
                            }));
                          }}
                          className="w-16 rounded border border-ink/20 px-2 py-1"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="sticky bottom-0 bg-paper/95 backdrop-blur py-4 border-t border-ink/10 flex gap-3"><button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-60">{saving?"جارٍ الحفظ...":form.id?"حفظ التعديلات":"إضافة الموديل"}</button><button type="button" onClick={onClose} className="btn-secondary">إلغاء</button></div>
      </form>
    </motion.div>
  </div>;
}

function EditorFromProduct(product: Product): EditorData {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    category: product.category,
    price: String(product.price),
    oldPrice: product.oldPrice ? String(product.oldPrice) : "",
    stock: String(product.stock),
    sizes: [...product.sizes],
    colors: [...product.colors],
    variantStock: { ...((product as Product & { variantStock?: Record<string, number> }).variantStock ?? {}) },
    images: [...product.images],
    description: product.description,
    material: product.material,
    care: product.care,
    fitNote: product.fitNote,
    badge: product.badge || "",
    featured: product.featured,
    isNew: product.isNew,
    bestSeller: product.bestSeller,
  };
}
    export default function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authName, setAuthName] = useState("admin");
  const [authPassword, setAuthPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);
  const [section, setSection] = useState<Section>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<Stats>({ products: 0, orders: 0, messages: 0, revenue: 0 });
  const [ordersList, setOrdersList] = useState<AdminOrder[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [editor, setEditor] = useState<EditorData | null>(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [zonesBusy, setZonesBusy] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = (message: string) => { setNotice(message); if (noticeTimer.current) clearTimeout(noticeTimer.current); noticeTimer.current = setTimeout(() => setNotice(""), 3600); };

  const refresh = useCallback(async () => {
    const [productsResponse, overviewResponse, settingsResponse, ordersResponse, messagesResponse, zonesResponse] = await Promise.all([
      fetch("/api/admin/products", { cache: "no-store" }), fetch("/api/admin/overview", { cache: "no-store" }), fetch("/api/admin/settings", { cache: "no-store" }), fetch("/api/admin/orders", { cache: "no-store" }), fetch("/api/admin/messages", { cache: "no-store" }), fetch("/api/admin/shipping", { cache: "no-store" }),
    ]);
    const [productsData, overviewData, settingsData, ordersData, messagesData, zonesData] = await Promise.all([productsResponse.json(), overviewResponse.json(), settingsResponse.json(), ordersResponse.json(), messagesResponse.json(), zonesResponse.json()]);
    if (productsData.ok) setProducts(productsData.products);
    if (overviewData.ok) setStats({ products: overviewData.products, orders: overviewData.orders, messages: overviewData.messages, revenue: overviewData.revenue });
    if (settingsData.ok) setSettings(settingsData.settings);
    if (ordersData.ok) setOrdersList(ordersData.orders);
    if (messagesData.ok) setMessages(messagesData.messages);
    if (zonesData.ok) setZones(zonesData.zones);
  }, []);

  async function saveZones(event: FormEvent) {
    event.preventDefault(); setZonesBusy(true);
    try {
      const response = await fetch("/api/admin/shipping", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ zones }) });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "تعذّر حفظ أسعار الشحن.");
      setZones(data.zones); notify("تم حفظ أسعار الشحن للمحافظات.");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر حفظ أسعار الشحن."); }
    finally { setZonesBusy(false); }
  }

  async function deleteZone(zone: ShippingZone) {
    if (zone.id <= 0) { setZones((previous) => previous.filter((item) => item !== zone)); return; }
    if (!window.confirm(`حذف ${zone.governorate} من قائمة الشحن؟`)) return;
    const response = await fetch(`/api/admin/shipping?id=${zone.id}`, { method: "DELETE" });
    const data = await response.json();
    if (data.ok) { setZones(data.zones); notify("تم حذف المحافظة."); } else notify(data.message || "تعذّر الحذف.");
  }

  const updateZone = (target: ShippingZone, patch: Partial<ShippingZone>) => setZones((previous) => previous.map((item) => (item === target ? { ...item, ...patch } : item)));

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" }).then((response) => response.json()).then(async (data) => {
      setNeedsSetup(Boolean(data.needsSetup));
      setAuthenticated(Boolean(data.authenticated));
      if (data.authenticated) await refresh();
    }).catch(() => setAuthError("تعذّر الاتصال بالمتجر.")).finally(() => setLoading(false));
  }, [refresh]);

  async function submitAuth(event: FormEvent) {
    event.preventDefault(); setAuthError("");
    if (needsSetup && authPassword !== confirmPassword) { setAuthError("كلمتا السر غير متطابقتين."); return; }
    if (needsSetup && authPassword.length < 10) { setAuthError("كلمة السر لازم تكون 10 أحرف على الأقل."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/admin/session", { method: needsSetup ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: authName, password: authPassword }) });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "تعذّر تسجيل الدخول.");
      setAuthenticated(true); setNeedsSetup(false); setAuthPassword(""); setConfirmPassword(""); await refresh();
    } catch (error) { setAuthError(error instanceof Error ? error.message : "تعذّر تسجيل الدخول."); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false); setNeedsSetup(false); setProducts([]); setOrdersList([]); setMessages([]);
  }

  async function saveSettings(event: FormEvent) {
    event.preventDefault(); setSettingsBusy(true);
    try {
      const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.message || "تعذّر حفظ الإعدادات.");
      setSettings(data.settings); notify("تم حفظ إعدادات المتجر.");
    } catch (error) { notify(error instanceof Error ? error.message : "تعذّر حفظ الإعدادات."); }
    finally { setSettingsBusy(false); }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`حذف «${product.name}» نهائيًا؟`)) return;
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const data = await response.json();
    if (data.ok) { await refresh(); notify("تم حذف الموديل."); } else notify(data.message || "تعذّر حذف الموديل.");
  }

  async function updateOrderStatus(orderId: number, status: string) {
    const response = await fetch(`/api/admin/orders/${orderId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data = await response.json();
    if (data.ok) { setOrdersList((previous) => previous.map((order) => order.id === orderId ? { ...order, status } : order)); notify("تم تحديث حالة الطلب."); }
    else notify(data.message || "تعذّر تحديث الطلب.");
  }

  if (loading) return <main className="min-h-[75vh] grid place-items-center"><span className="font-num text-xs tracking-[.2em] text-muted animate-pulse">SHIRTO · ADMIN</span></main>;

  if (!authenticated) return <main className="min-h-[78vh] bg-warm/60 flex items-center justify-center px-4 py-16"><div className="w-full max-w-[430px] bg-paper border border-ink/10 p-7 sm:p-9 shadow-[0_20px_70px_rgba(23,23,21,.09)]"><div className="flex justify-center"><BrandLogo size="lg"/></div><p className="mt-8 text-[10px] uppercase tracking-[.22em] text-accent font-extrabold text-center">STORE MANAGEMENT</p><h1 className="mt-2 text-center serif-display text-2xl font-extrabold">{needsSetup ? "أنشئ حساب إدارة المتجر" : "مرحبًا بعودتك"}</h1><p className="mt-2 text-center text-xs text-muted leading-6">{needsSetup ? "كلمة السر دي خاصة بيك. ما تشاركهاش مع أي حد." : "سجّل دخولك لإدارة موديلات Shirto وطلباته."}</p><form onSubmit={submitAuth} className="mt-7 space-y-4"><FormField label="اسم المستخدم"><input required value={authName} onChange={(event)=>setAuthName(event.target.value)} className="input-clean text-left" dir="ltr" autoComplete="username"/></FormField><FormField label="كلمة السر"><input required minLength={needsSetup?10:1} type="password" value={authPassword} onChange={(event)=>setAuthPassword(event.target.value)} className="input-clean text-left" dir="ltr" autoComplete={needsSetup?"new-password":"current-password"}/></FormField>{needsSetup&&<FormField label="تأكيد كلمة السر"><input required type="password" value={confirmPassword} onChange={(event)=>setConfirmPassword(event.target.value)} className="input-clean text-left" dir="ltr" autoComplete="new-password"/></FormField>}{authError&&<p className="text-xs text-accent font-bold bg-[#8d4b4214] p-3">{authError}</p>}<button disabled={busy} className="btn-primary w-full mt-2 disabled:opacity-50">{busy?"لحظة واحدة...":needsSetup?"إنشاء حساب الإدارة":"تسجيل الدخول"}</button></form><Link href="/" className="block mt-6 text-center text-[11px] text-muted hover:text-ink">العودة إلى المتجر</Link></div></main>;

  const filteredProducts = products.filter((product) => `${product.name} ${product.slug} ${product.category}`.toLocaleLowerCase("ar").includes(search.toLocaleLowerCase("ar")));
  const title = NAV.find((item) => item.key === section)?.label || "نظرة عامة";

  return <div className="min-h-[85vh] bg-[#f2f1ee]">
    <div className="shirto-container py-5 flex items-center justify-between"><div className="flex items-center gap-4"><BrandLogo size="sm"/><span className="hidden sm:block h-7 w-px bg-ink/10"/><span className="hidden sm:block text-[10px] uppercase tracking-[.2em] text-muted font-bold">STORE ADMIN</span></div><div className="flex items-center gap-2"><Link href="/" className="hidden sm:inline-flex items-center gap-2 px-4 py-2 border border-ink/15 text-xs font-bold hover:bg-white">عرض المتجر<ArrowUpRightIcon className="w-3.5 h-3.5"/></Link><button type="button" onClick={logout} className="px-3 py-2 text-xs font-bold text-muted hover:text-accent">تسجيل الخروج</button></div></div>
    <div className="shirto-container pb-14 grid lg:grid-cols-[220px_1fr] gap-6">
      <aside className="hidden lg:block"><div className="sticky top-32 bg-paper border border-ink/10 p-3"><p className="px-3 py-3 text-[9px] uppercase tracking-[.2em] font-extrabold text-muted">SHIRTO STORE</p>{NAV.map(({key,label,icon:Icon})=><button key={key} type="button" onClick={()=>setSection(key)} className={`w-full flex items-center gap-3 px-3 py-3 rounded text-xs font-bold text-right transition-colors ${section===key?"bg-ink text-white":"text-ink/75 hover:bg-warm"}`}><Icon className="w-4 h-4"/><span className="flex-1">{label}</span>{key==="orders"&&stats.orders>0&&<span className="font-num text-[9px] opacity-70">{stats.orders}</span>}</button>)}<Link href="/" className="mt-4 block px-3 py-3 text-[10px] text-muted hover:text-ink border-t border-ink/10">← العودة للمتجر</Link></div></aside>
      <main className="min-w-0">
        <div className="flex items-center justify-between gap-3 mb-5"><div><p className="text-[9px] uppercase tracking-[.2em] text-accent font-extrabold">SHIRTO / CONTROL PANEL</p><h1 className="mt-1 text-2xl font-extrabold">{title}</h1></div><button type="button" onClick={()=>setMobileNav(!mobileNav)} className="lg:hidden w-10 h-10 bg-paper border border-ink/10 flex items-center justify-center"><MenuIcon className="w-4 h-4"/></button></div>
        {mobileNav&&<div className="lg:hidden mb-4 p-2 bg-paper border border-ink/10 grid grid-cols-2 gap-1">{NAV.map(({key,label})=><button key={key} onClick={()=>{setSection(key);setMobileNav(false)}} className={`text-xs font-bold p-3 text-right ${section===key?"bg-ink text-white":""}`}>{label}</button>)}</div>}
        {notice&&<motion.div initial={{opacity:0,y:-5}} animate={{opacity:1,y:0}} className="mb-4 px-4 py-3 bg-[#687060]/10 border border-[#687060]/20 text-xs font-bold">{notice}</motion.div>}
        <AnimatePresence mode="wait">
          {section==="overview"&&<motion.div key="overview" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="space-y-5"><div className="grid grid-cols-2 xl:grid-cols-4 gap-3">{[{label:"إجمالي الموديلات",value:stats.products,icon:BagIcon},{label:"الطلبات",value:stats.orders,icon:TruckIcon},{label:"الرسائل",value:stats.messages,icon:HeartIcon},{label:"مبيعات تم تسليمها",value:formatEGP(stats.revenue),icon:ShieldIcon}].map(({label,value,icon:Icon})=><div key={label} className="bg-paper border border-ink/10 p-4 sm:p-5"><div className="flex items-start justify-between gap-2"><p className="text-[10px] text-muted font-bold">{label}</p><Icon className="w-4 h-4 text-muted"/></div><p className="mt-4 font-num text-xl sm:text-2xl font-extrabold">{value}</p></div>)}</div><div className="grid xl:grid-cols-2 gap-4"><div className="bg-paper border border-ink/10 p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-[9px] tracking-[.18em] text-accent font-bold">YOUR CATALOG</p><h2 className="font-extrabold mt-1">الموديلات</h2></div><button onClick={()=>{setEditor(emptyEditor());setSection("products")}} className="btn-primary !min-h-9 !py-1.5 !px-3 text-[10px]"><PlusIcon className="w-3.5 h-3.5"/>إضافة موديل</button></div>{products.length?products.slice(0,4).map((product)=><div key={product.id} className="flex items-center gap-3 py-3 border-b border-ink/5 last:border-0"><img src={product.images[0]||"/images/shirto-editorial-man.jpg"} alt="" className="w-10 h-12 object-cover bg-warm"/><div className="flex-1 min-w-0"><p className="text-xs font-bold truncate">{product.name}</p><p className="mt-1 text-[10px] text-muted">المخزون: {product.stock}</p></div><span className="font-num text-xs font-bold">{formatEGP(product.price)}</span></div>):<div className="py-10 text-center text-xs text-muted">الكتالوج لسه فاضي — ارفع أول موديل.</div>}</div><div className="bg-ink text-white p-6 sm:p-7 flex flex-col justify-between min-h-[260px]"><div><p className="text-[9px] tracking-[.23em] text-white/45 font-bold">GET STARTED</p><h2 className="serif-display text-3xl font-extrabold mt-3">متجرك، على ذوقك.</h2><p className="mt-3 text-xs leading-6 text-white/65">ابدأ بإضافة أول موديل، وبعدها ارفع صوره وحدد تفاصيله ومخزونه. كل شيء يظهر تلقائيًا في المتجر.</p></div><button onClick={()=>{setEditor(emptyEditor());setSection("products")}} className="mt-7 self-start bg-white text-ink px-5 py-3 text-xs font-extrabold flex items-center gap-2 hover:bg-warm">أضف موديلك الأول<ArrowLeftIcon className="w-4 h-4"/></button></div></div><div className="bg-paper border border-ink/10 p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"><div><p className="text-xs font-extrabold">خلّي المتجر جاهز للطلبات</p><p className="text-[10px] text-muted mt-1">أضف رقم واتساب وحدد تكلفة الشحن حتى يشوفهم العميل.</p></div><button onClick={()=>setSection("settings")} className="text-xs font-extrabold border-b border-ink pb-1">إعدادات المتجر ←</button></div></motion.div>}

          {section==="products"&&<motion.div key="products" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}><div className="bg-paper border border-ink/10 p-4 sm:p-5 mb-4 flex flex-col sm:flex-row gap-3 justify-between"><input value={search} onChange={(event)=>setSearch(event.target.value)} className="input-clean flex-1" placeholder="ابحث باسم الموديل..."/><button onClick={()=>setEditor(emptyEditor())} className="btn-primary"><PlusIcon className="w-4 h-4"/>إضافة موديل جديد</button></div>{filteredProducts.length?<div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">{filteredProducts.map((product)=> <article key={product.id} className="bg-paper border border-ink/10 p-3 flex gap-3"><img src={product.images[0]||"/images/shirto-editorial-man.jpg"} alt={product.name} className="w-[76px] h-[98px] object-cover bg-warm shrink-0"/><div className="flex-1 min-w-0 flex flex-col"><div className="flex-1"><p className="text-xs font-extrabold truncate">{product.name}</p><p className="text-[10px] text-muted mt-1">{CATEGORIES.find((item)=>item.key===product.category)?.label||product.category}</p><p className="font-num text-xs font-extrabold mt-2">{formatEGP(product.price)}</p><p className="text-[10px] text-muted mt-1">المخزون: {product.stock}</p></div><div className="flex items-center gap-3 mt-2"><button onClick={()=>setEditor(EditorFromProduct(product))} className="text-[10px] font-extrabold underline">تعديل</button><button onClick={()=>deleteProduct(product)} className="text-[10px] text-accent font-extrabold underline">حذف</button>{product.featured&&<span className="text-[9px] text-muted mr-auto">مميز</span>}</div></div></article>)}</div>:<div className="bg-paper border border-ink/10 py-16 text-center"><BagIcon className="w-8 h-8 text-muted mx-auto"/><h2 className="mt-4 font-extrabold">مافيش موديلات هنا</h2><p className="mt-2 text-xs text-muted">ابدأ بإضافة أول قطعة لمتجرك.</p><button onClick={()=>setEditor(emptyEditor())} className="btn-primary mt-5"><PlusIcon className="w-4 h-4"/>أضف موديل</button></div>}</motion.div>}

          {section==="orders"&&<motion.div key="orders" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="space-y-3">{ordersList.length?ordersList.map((order)=><article key={order.id} className="bg-paper border border-ink/10 p-4 sm:p-5"><div className="flex flex-wrap justify-between gap-3"><div><p className="font-num text-xs font-extrabold" dir="ltr">{order.orderNumber}</p><p className="mt-1 text-xs font-bold">{order.customerName} · {order.phone}</p><p className="mt-1 text-[10px] text-muted">{order.city} · {new Date(order.createdAt).toLocaleString("ar-EG")}</p></div><div className="text-left"><p className="font-num text-sm font-extrabold">{formatEGP(order.total)}</p><select aria-label="حالة الطلب" value={order.status} onChange={(event)=>updateOrderStatus(order.id,event.target.value)} className="mt-2 border border-ink/10 bg-white px-2 py-1 text-[10px] font-bold">{Object.entries(STATUS_LABELS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div></div><div className="mt-4 pt-3 border-t border-ink/10 text-[10px] text-muted space-y-1">{order.items.map((item,index)=><p key={index}>{item.name} · {item.size||"مقاس موحد"} · عدد {item.qty}</p>)}<p className="mt-2">العنوان: {order.address}</p></div></article>):<div className="bg-paper border border-ink/10 py-16 text-center text-sm text-muted">لسه مافيش طلبات.</div>}</motion.div>}

          {section==="messages"&&<motion.div key="messages" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="space-y-3">{messages.length?messages.map((message)=><article key={message.id} className="bg-paper border border-ink/10 p-4 sm:p-5"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-extrabold">{message.name} · {message.phone}</p><p className="mt-1 text-[10px] text-muted">{message.topic} · {new Date(message.createdAt).toLocaleString("ar-EG")}</p></div><span className="font-num text-[10px] text-muted" dir="ltr">{message.reference}</span></div><p className="mt-4 text-xs leading-6">{message.message}</p></article>):<div className="bg-paper border border-ink/10 py-16 text-center text-sm text-muted">لا توجد رسائل بعد.</div>}</motion.div>}

          {section==="shipping"&&<motion.form key="shipping" onSubmit={saveZones} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="bg-paper border border-ink/10 p-5 sm:p-7"><div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5"><div><p className="text-[10px] uppercase tracking-[.2em] text-accent font-extrabold">SHIPPING BY GOVERNORATE</p><h2 className="font-extrabold mt-1">سعر الشحن لكل محافظة</h2><p className="text-[10px] text-muted mt-1 leading-5">الأسعار دي بتظهر للعميل في سلايد التأكيد وبتتحسب تلقائيًا حسب محافظته.</p></div><button type="button" onClick={()=>setZones((previous)=>[...previous,{id:0,governorate:"",fee:0,etaDays:"2-4",active:true,sortOrder:previous.length+1}])} className="btn-secondary min-h-9 px-3 py-1.5 text-[11px]"><PlusIcon className="w-3.5 h-3.5"/>إضافة محافظة</button></div><div className="overflow-x-auto border border-ink/10 bg-white"><table className="w-full text-xs min-w-[560px]"><thead className="bg-paper text-[10px] uppercase tracking-[.12em] text-muted"><tr><th className="px-3 py-3 text-right font-extrabold">المحافظة</th><th className="px-3 py-3 text-right font-extrabold">سعر الشحن (ج.م)</th><th className="px-3 py-3 text-right font-extrabold">المدة (أيام)</th><th className="px-3 py-3 text-right font-extrabold">مفعّلة</th><th className="px-3 py-3"></th></tr></thead><tbody>{zones.map((zone,index)=><tr key={zone.id>0?zone.id:`new-${index}`} className="border-t border-ink/5"><td className="px-3 py-2"><input aria-label="اسم المحافظة" value={zone.governorate} onChange={(event)=>updateZone(zone,{governorate:event.target.value})} className="input-clean min-h-9 py-1.5" placeholder="اسم المحافظة"/></td><td className="px-3 py-2"><input aria-label="سعر الشحن" type="number" min="0" value={zone.fee} onChange={(event)=>updateZone(zone,{fee:Number(event.target.value)})} className="input-clean min-h-9 py-1.5 font-num w-28"/></td><td className="px-3 py-2"><input aria-label="مدة التوصيل" value={zone.etaDays} onChange={(event)=>updateZone(zone,{etaDays:event.target.value})} className="input-clean min-h-9 py-1.5 font-num w-24" placeholder="2-4"/></td><td className="px-3 py-2"><label className="inline-flex items-center gap-2 text-[11px] font-bold"><input type="checkbox" checked={zone.active} onChange={(event)=>updateZone(zone,{active:event.target.checked})} className="accent-ink w-4 h-4"/>{zone.active?"نعم":"لا"}</label></td><td className="px-3 py-2 text-left"><button type="button" onClick={()=>deleteZone(zone)} className="text-[10px] text-accent font-extrabold underline">حذف</button></td></tr>)}{zones.length===0&&<tr><td colSpan={5} className="px-3 py-8 text-center text-muted">لا توجد محافظات — أضف أول محافظة.</td></tr>}</tbody></table></div><button disabled={zonesBusy} className="btn-primary mt-5 disabled:opacity-60">{zonesBusy?"جارٍ الحفظ...":"حفظ أسعار الشحن"}</button></motion.form>}

          {section==="settings"&&<motion.form key="settings" onSubmit={saveSettings} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="bg-paper border border-ink/10 p-5 sm:p-7"><p className="text-[10px] text-muted leading-6 mb-6">البيانات هنا تظهر تلقائيًا في المتجر وصفحاته. اترك الحقول الاجتماعية فارغة لو لم تكن جاهزة بعد.</p><div className="grid sm:grid-cols-2 gap-4"><FormField label="اسم المتجر"><input value={settings.storeName} onChange={(event)=>setSettings({...settings,storeName:event.target.value})} className="input-clean"/></FormField><FormField label="رقم واتساب الدولي" hint="مثال: 2010... بدون +"><input dir="ltr" value={settings.whatsapp} onChange={(event)=>setSettings({...settings,whatsapp:event.target.value})} className="input-clean text-left font-num" placeholder="2010xxxxxxxx"/></FormField><FormField label="رقم التواصل"><input dir="ltr" value={settings.phone} onChange={(event)=>setSettings({...settings,phone:event.target.value})} className="input-clean text-left font-num" placeholder="01xxxxxxxxx"/></FormField><FormField label="البريد الإلكتروني"><input type="email" dir="ltr" value={settings.email} onChange={(event)=>setSettings({...settings,email:event.target.value})} className="input-clean text-left" placeholder="hello@shirto.store"/></FormField><FormField label="رسوم الشحن (جنيه)"><input type="number" min="0" value={settings.shippingFee} onChange={(event)=>setSettings({...settings,shippingFee:Number(event.target.value)})} className="input-clean font-num"/></FormField><FormField label="إنستجرام"><input dir="ltr" value={settings.instagram} onChange={(event)=>setSettings({...settings,instagram:event.target.value})} className="input-clean text-left" placeholder="https://instagram.com/..."/></FormField><FormField label="فيسبوك"><input dir="ltr" value={settings.facebook} onChange={(event)=>setSettings({...settings,facebook:event.target.value})} className="input-clean text-left" placeholder="https://facebook.com/..."/></FormField><FormField label="تيك توك"><input dir="ltr" value={settings.tiktok} onChange={(event)=>setSettings({...settings,tiktok:event.target.value})} className="input-clean text-left" placeholder="https://tiktok.com/@..."/></FormField><FormField label="عنوان المتجر"><input value={settings.address} onChange={(event)=>setSettings({...settings,address:event.target.value})} className="input-clean" placeholder="المحافظة، المنطقة، العنوان"/></FormField><div className="sm:col-span-2"><FormField label="شريط الإعلان أعلى الموقع"><input maxLength={180} value={settings.announcement} onChange={(event)=>setSettings({...settings,announcement:event.target.value})} className="input-clean"/></FormField></div></div><button disabled={settingsBusy} className="btn-primary mt-6 disabled:opacity-60">{settingsBusy?"جارٍ الحفظ...":"حفظ الإعدادات"}</button></motion.form>}
        </AnimatePresence>
      </main>
    </div>
    <AnimatePresence>{editor&&<ProductEditor initial={editor} onClose={()=>setEditor(null)} onSaved={async(message)=>{setEditor(null);await refresh();setSection("products");notify(message)}}/>}</AnimatePresence>
  </div>;
}
