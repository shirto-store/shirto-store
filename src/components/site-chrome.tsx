"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import type { StoreSettings } from "@/lib/constants";

export default function SiteChrome({ children, settings }: { children: ReactNode; settings: StoreSettings }) {
  const pathname = usePathname();
  // The home page is a full-screen slide deck and the admin panel has its own shell.
  if (pathname === "/" || pathname.startsWith("/admin")) return <main className="min-h-screen">{children}</main>;
  return <><SiteHeader/><main className="min-h-[60vh]">{children}</main><SiteFooter settings={settings}/></>;
}
