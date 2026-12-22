"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildWhatsAppUrl, type StoreSettings } from "@/lib/constants";

export type CartItem = {
  key: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  qty: number;
};
export type ProductLike = {
  slug: string;
  name: string;
  price: number;
  images: string[];
  colors: { name: string; hex: string }[];
  sizes: string[];
};
export type ToastData = { id: number; title: string; subtitle?: string; whatsappUrl?: string | null };
type CartStep = "bag" | "checkout" | "success";

type ShopContextValue = {
  settings: StoreSettings;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  wishlist: string[];
  cartOpen: boolean;
  wishlistOpen: boolean;
  checkoutStep: CartStep;
  setCheckoutStep: (step: CartStep) => void;
  toast: ToastData | null;
  openCart: (step?: CartStep) => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  addToCart: (product: ProductLike, size?: string, color?: string, qty?: number, openDrawer?: boolean) => void;
  buyNow: (product: ProductLike, size: string, color: string, qty: number) => void;
  updateQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  showToast: (data: Omit<ToastData, "id">) => void;
  dismissToast: () => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);
const CART_STORAGE = "shirto-store-cart-v1";
const WISH_STORAGE = "shirto-store-wishlist-v1";

export function ShopProvider({ children, settings }: { children: ReactNode; settings: StoreSettings }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<CartStep>("bag");
  const [toast, setToast] = useState<ToastData | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE);
      const savedWish = localStorage.getItem(WISH_STORAGE);
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {}
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (loaded.current) try { localStorage.setItem(CART_STORAGE, JSON.stringify(cart)); } catch {}
  }, [cart]);
  useEffect(() => {
    if (loaded.current) try { localStorage.setItem(WISH_STORAGE, JSON.stringify(wishlist)); } catch {}
  }, [wishlist]);
  useEffect(() => {
    if (!cartOpen && !wishlistOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [cartOpen, wishlistOpen]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setCartOpen(false); setWishlistOpen(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showToast = useCallback((data: Omit<ToastData, "id">) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ ...data, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 4200);
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);
  const openCart = useCallback((step: CartStep = "bag") => { setWishlistOpen(false); setCheckoutStep(step); setCartOpen(true); }, []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openWishlist = useCallback(() => { setCartOpen(false); setWishlistOpen(true); }, []);
  const closeWishlist = useCallback(() => setWishlistOpen(false), []);

  const addToCart = useCallback((product: ProductLike, size = "", color = "", qty = 1, shouldOpen = false) => {
    const key = `${product.slug}__${size || "one"}__${color || "default"}`;
    setCart((previous) => {
      const existing = previous.find((item) => item.key === key);
      if (existing) return previous.map((item) => item.key === key ? { ...item, qty: item.qty + qty } : item);
      return [...previous, { key, slug: product.slug, name: product.name, price: product.price, image: product.images[0] || "", size, color, qty }];
    });
    if (shouldOpen) openCart("bag");
    const whatsappUrl = settings.whatsapp
      ? buildWhatsAppUrl(settings.whatsapp, `مرحبًا Shirto Store، أريد الاستفسار عن ${product.name}${size ? ` مقاس ${size}` : ""}.`)
      : null;
    showToast({ title: "أُضيف المنتج إلى حقيبتك", subtitle: product.name, whatsappUrl });
  }, [openCart, settings.whatsapp, showToast]);

  const buyNow = useCallback((product: ProductLike, size: string, color: string, qty: number) => {
    const key = `${product.slug}__${size || "one"}__${color || "default"}`;
    setCart((previous) => {
      const existing = previous.find((item) => item.key === key);
      if (existing) return previous.map((item) => item.key === key ? { ...item, qty: item.qty + qty } : item);
      return [...previous, { key, slug: product.slug, name: product.name, price: product.price, image: product.images[0] || "", size, color, qty }];
    });
    openCart("checkout");
  }, [openCart]);

  const updateQty = useCallback((key: string, delta: number) => setCart((previous) => previous.map((item) => item.key === key ? { ...item, qty: Math.max(0, item.qty + delta) } : item).filter((item) => item.qty > 0)), []);
  const removeFromCart = useCallback((key: string) => setCart((previous) => previous.filter((item) => item.key !== key)), []);
  const clearCart = useCallback(() => setCart([]), []);
  const toggleWishlist = useCallback((slug: string) => setWishlist((previous) => previous.includes(slug) ? previous.filter((item) => item !== slug) : [...previous, slug]), []);
  const isWishlisted = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.qty * item.price, 0), [cart]);

  const value: ShopContextValue = {
    settings, cart, cartCount, cartSubtotal, wishlist, cartOpen, wishlistOpen,
    checkoutStep, setCheckoutStep, toast, openCart, closeCart, openWishlist,
    closeWishlist, addToCart, buyNow, updateQty, removeFromCart, clearCart,
    toggleWishlist, isWishlisted, showToast, dismissToast,
  };
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error("useShop must be used inside ShopProvider");
  return value;
}
