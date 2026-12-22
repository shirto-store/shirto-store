import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export default function NotFound() {
  return <section className="shirto-container py-28 min-h-[65vh] text-center flex flex-col items-center justify-center"><BrandLogo size="lg"/><p className="font-num mt-9 text-xs tracking-[.28em] text-accent font-bold">404 · NOT FOUND</p><h1 className="serif-display mt-3 text-4xl sm:text-5xl font-extrabold">الصفحة مش موجودة</h1><p className="mt-4 text-sm text-muted">يمكن الرابط اتغيّر — خلينا نرجعك للمكان الصح.</p><Link href="/" className="btn-primary mt-7">العودة للرئيسية</Link></section>;
}
