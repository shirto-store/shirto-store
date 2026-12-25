export const BRAND_NAME = "shirto store";
export const DEFAULT_SHIPPING_FEE = 80;
export const DEFAULT_FREE_SHIPPING_LIMIT = 0;
export const DEFAULT_CURRENCY = "ج.م";
export const ADMIN_COOKIE_NAME = "shirto_admin_session";

export const CATEGORIES = [
  { key: "men", label: "رجالي" },
  { key: "women", label: "حريمي" },
  { key: "kids", label: "أطفال" },
  { key: "shirts", label: "قمصان" },
  { key: "tees", label: "تيشيرتات" },
  { key: "hoodies", label: "هوديز" },
  { key: "pants", label: "بناطيل" },
  { key: "dresses", label: "فساتين" },
  { key: "outerwear", label: "جاكيتات" },
  { key: "accessories", label: "إكسسوارات" },
  { key: "other", label: "أخرى" },
] as const;

export const COMMON_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"] as const;

export const DEFAULT_SETTINGS = {
  storeName: BRAND_NAME,
  whatsapp: "",
  phone: "",
  email: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  address: "",
  shippingFee: DEFAULT_SHIPPING_FEE,
  freeShippingLimit: DEFAULT_FREE_SHIPPING_LIMIT,
  announcement: "تشكيلة جديدة قريبا — تابعونا",
  currency: DEFAULT_CURRENCY,
};

export type StoreSettings = typeof DEFAULT_SETTINGS;

export type ColorSwatch = {
  name: string;
  hex: string;
};

export type OrderItem = {
  slug: string;
  name: string;
  price: number;
  size: string;
  color: string;
  qty: number;
  image?: string;
};

export function formatEGP(amount: number) {
  return `${Number(amount || 0).toLocaleString("en-US")} ${DEFAULT_CURRENCY}`;
}

export function normalizeEgyptPhone(phone: string) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("0020")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `20${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string) {
  const normalized = normalizeEgyptPhone(phone);
  const base = normalized ? `https://wa.me/${normalized}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function getCategoryLabel(key: string) {
  return CATEGORIES.find((category) => category.key === key)?.label || "أخرى";
}

export type ShippingZone = {
  id: number;
  governorate: string;
  fee: number;
  etaDays: string;
  active: boolean;
  sortOrder: number;
};

/** Default per-governorate shipping fees (EGP) — editable from the admin panel. */
export const DEFAULT_SHIPPING_ZONES: { governorate: string; fee: number; etaDays: string }[] = [
  { governorate: "القاهرة", fee: 60, etaDays: "1-2" },
  { governorate: "الجيزة", fee: 60, etaDays: "1-2" },
  { governorate: "القليوبية", fee: 65, etaDays: "1-3" },
  { governorate: "الإسكندرية", fee: 70, etaDays: "2-3" },
  { governorate: "الدقهلية", fee: 75, etaDays: "2-3" },
  { governorate: "الغربية", fee: 75, etaDays: "2-3" },
  { governorate: "الشرقية", fee: 75, etaDays: "2-3" },
  { governorate: "المنوفية", fee: 75, etaDays: "2-3" },
  { governorate: "البحيرة", fee: 75, etaDays: "2-3" },
  { governorate: "كفر الشيخ", fee: 75, etaDays: "2-3" },
  { governorate: "دمياط", fee: 75, etaDays: "2-3" },
  { governorate: "بورسعيد", fee: 80, etaDays: "2-3" },
  { governorate: "الإسماعيلية", fee: 80, etaDays: "2-3" },
  { governorate: "السويس", fee: 80, etaDays: "2-3" },
  { governorate: "الفيوم", fee: 80, etaDays: "2-4" },
  { governorate: "بني سويف", fee: 80, etaDays: "2-4" },
  { governorate: "المنيا", fee: 85, etaDays: "3-4" },
  { governorate: "أسيوط", fee: 90, etaDays: "3-4" },
  { governorate: "سوهاج", fee: 90, etaDays: "3-4" },
  { governorate: "قنا", fee: 95, etaDays: "3-5" },
  { governorate: "الأقصر", fee: 95, etaDays: "3-5" },
  { governorate: "أسوان", fee: 100, etaDays: "3-5" },
  { governorate: "البحر الأحمر", fee: 100, etaDays: "3-5" },
  { governorate: "مطروح", fee: 100, etaDays: "3-5" },
  { governorate: "شمال سيناء", fee: 110, etaDays: "4-6" },
  { governorate: "جنوب سيناء", fee: 110, etaDays: "4-6" },
  { governorate: "الوادي الجديد", fee: 110, etaDays: "4-6" },
];
