import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { getAllProducts, getStoreSettings } from "@/db/queries";
import Providers from "@/components/providers";
import SiteChrome from "@/components/site-chrome";
import CartDrawer from "@/components/cart-drawer";
import WishlistDrawer from "@/components/wishlist-drawer";
import Toast from "@/components/toast";

export const dynamic = "force-dynamic";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://shirto.store";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Shirto Store — قطع تعبّر عنك",
  description: "اكتشف تشكيلتك القادمة في Shirto Store. أزياء مختارة بعناية وتجربة تسوق سهلة وتوصيل لباب بيتك.",
  keywords: ["Shirto Store", "ملابس", "أزياء", "تسوق أونلاين", "ملابس أونلاين"],
  alternates: { canonical: "/" },
  icons: { icon: "/shirto-monogram.svg", apple: "/shirto-monogram.svg" },
  openGraph: {
    title: "Shirto Store — قطع تعبّر عنك",
    description: "تشكيلة Shirto المختارة بعناية — اكتشف أسلوبك الجديد.",
    siteName: "Shirto Store",
    locale: "ar_EG",
    type: "website",
    images: [{ url: "/images/shirto-editorial-man.jpg", width: 1400, height: 1800, alt: "Shirto Store" }],
  },
  twitter: { card: "summary_large_image", title: "Shirto Store", description: "قطع تعبّر عنك." },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [products, settings] = await Promise.all([getAllProducts(), getStoreSettings()]);
  return (
    <html lang="ar" dir="rtl">
      <body className="paper-grain bg-paper text-ink antialiased">
        <Providers settings={settings}>
          <SiteChrome settings={settings}>{children}</SiteChrome>
          <CartDrawer />
          <WishlistDrawer products={products} />
          <Toast />
        </Providers>
      </body>
    </html>
  );
}
