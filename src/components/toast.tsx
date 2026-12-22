"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/context/shop-context";
import { CheckIcon, CloseIcon, WhatsAppIcon } from "./brand-icons";

export default function Toast() {
  const { toast, dismissToast } = useShop();
  return <div className="fixed bottom-5 left-4 sm:left-6 z-[70] w-[calc(100%-2rem)] sm:w-[350px] pointer-events-none"><AnimatePresence>{toast && <motion.div key={toast.id} role="status" initial={{ opacity: 0, y: 24, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} className="pointer-events-auto bg-white border border-ink/10 shadow-xl p-4 flex items-start gap-3"><span className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center shrink-0"><CheckIcon className="w-4 h-4"/></span><div className="flex-1 min-w-0"><p className="text-sm font-extrabold">{toast.title}</p>{toast.subtitle && <p className="mt-1 text-xs text-muted">{toast.subtitle}</p>}{toast.whatsappUrl && <a href={toast.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-accent"><WhatsAppIcon className="w-3.5 h-3.5"/>استفسر عبر واتساب</a>}</div><button type="button" onClick={dismissToast} aria-label="إغلاق" className="text-muted"><CloseIcon className="w-4 h-4"/></button></motion.div>}</AnimatePresence></div>;
}
