import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ArrowUpRightIcon, FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/brand-icons";
import { buildWhatsAppUrl, type StoreSettings } from "@/lib/constants";

export default function SiteFooter({ settings }: { settings: StoreSettings }) {
  const socials = [
    { name: "Instagram", href: settings.instagram, Icon: InstagramIcon },
    { name: "Facebook", href: settings.facebook, Icon: FacebookIcon },
    { name: "TikTok", href: settings.tiktok, Icon: TikTokIcon },
    { name: "WhatsApp", href: settings.whatsapp ? buildWhatsAppUrl(settings.whatsapp, "مرحبًا Shirto Store") : "", Icon: WhatsAppIcon },
  ].filter((item) => item.href);

  return (
    <footer className="bg-[#efede7] border-t border-ink/10">
      <div className="shirto-container py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-12 border-b border-ink/10">
          <div className="md:col-span-5">
            <BrandLogo size="lg" />
            <p className="mt-7 max-w-sm text-sm text-muted leading-7">
              Shirto Store — مساحة بسيطة تكتشف فيها قطعك المفضلة. أضف موديلاتك من لوحة التحكم وخلي تشكيلتك تحكي عنك.
            </p>
            {socials.length > 0 && <div className="mt-6 flex items-center gap-2.5">{socials.map(({ name, href, Icon }) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="w-10 h-10 rounded-full border border-ink/15 flex items-center justify-center hover:bg-ink hover:text-white transition-colors"><Icon className="w-[17px] h-[17px]"/></a>)}</div>}
          </div>
          <div className="md:col-span-2">
            <h2 className="text-xs uppercase tracking-[.18em] font-extrabold text-ink mb-5">اكتشف</h2>
            <ul className="space-y-3 text-sm text-muted font-semibold"><li><Link className="hover:text-ink" href="/shop">كل المنتجات</Link></li><li><Link className="hover:text-ink" href="/shop?sort=newest">وصل حديثًا</Link></li><li><Link className="hover:text-ink" href="/story">عن Shirto</Link></li><li><Link className="hover:text-ink" href="/contact">تواصل معنا</Link></li></ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="text-xs uppercase tracking-[.18em] font-extrabold text-ink mb-5">مساعدتك</h2>
            <ul className="space-y-3 text-sm text-muted font-semibold"><li><Link className="hover:text-ink" href="/contact#shipping">الشحن والتوصيل</Link></li><li><Link className="hover:text-ink" href="/contact#returns">الاستبدال والاسترجاع</Link></li><li><Link className="hover:text-ink" href="/contact#faq">الأسئلة الشائعة</Link></li>{settings.phone && <li><a className="hover:text-ink" href={`tel:${settings.phone.replace(/\s/g, "")}`} dir="ltr">{settings.phone}</a></li>}</ul>
          </div>
          <div className="md:col-span-3">
            <h2 className="text-xs uppercase tracking-[.18em] font-extrabold text-ink mb-5">زورنا أو كلمنا</h2>
            <p className="text-sm text-muted leading-7">{settings.address || "تجربة تسوق سهلة وآمنة، والتوصيل لباب بيتك."}</p>
            {settings.email && <a href={`mailto:${settings.email}`} className="block mt-3 text-sm font-semibold hover:text-accent">{settings.email}</a>}
            {settings.whatsapp && <a href={buildWhatsAppUrl(settings.whatsapp, "مرحبًا Shirto Store")} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-extrabold hover:text-accent"><span>راسلنا على واتساب</span><ArrowUpRightIcon className="w-4 h-4"/></a>}
          </div>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-muted">
          <p>© {new Date().getFullYear()} {settings.storeName || "Shirto Store"}. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4"><span>الدفع عند الاستلام</span><span>•</span><span>تسوق آمن</span><span>•</span><Link href="/admin" className="hover:text-ink">لوحة المتجر</Link></div>
        </div>
      </div>
    </footer>
  );
}
