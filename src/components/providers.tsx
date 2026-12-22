"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { ShopProvider } from "@/context/shop-context";
import type { StoreSettings } from "@/lib/constants";

export default function Providers({ children, settings }: { children: ReactNode; settings: StoreSettings }) {
  return <MotionConfig reducedMotion="user"><ShopProvider settings={settings}>{children}</ShopProvider></MotionConfig>;
}
