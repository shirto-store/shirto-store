import type { Metadata } from "next";
import { getStoreSettings } from "@/db/queries";
import ContactForm from "@/components/contact/contact-form";
import FaqAccordion from "@/components/contact/faq";
import { BrandLogo } from "@/components/brand-logo";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/brand-icons";
import { buildWhatsAppUrl } from "@/lib/constants";

export const metadata: Metadata = { title: "تواصل معنا — Shirto Store", description: "نحن هنا لمساعدتك في طلبك، المقاسات، الشحن أو أي استفسار حول Shirto Store." };

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const socials = [
    { label: "Instagram", href: settings.instagram, Icon: InstagramIcon },
    { label: "Facebook", href: settings.facebook, Icon: FacebookIcon },
    { label: "TikTok", href: settings.tiktok, Icon: TikTokIcon },
  ].filter((item) => item.href);
  return <>
    <section className="shirto-container pt-12 sm:pt-20 pb-12"><p className="text-[10px] uppercase tracking-[.22em] text-accent font-extrabold">WE'RE HERE TO HELP</p><h1 className="serif-display font-extrabold text-4xl sm:text-6xl mt-3">يسعدنا تواصلك.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-muted">عندك سؤال عن موديل أو طلب؟ فريق Shirto جاهز يساعدك ويجاوبك بكل وضوح.</p></section>
    <section className="shirto-container pb-16 grid lg:grid-cols-[.8fr_1.2fr] gap-6 items-start">
      <div className="space-y-3"><div className="bg-ink text-white p-6 sm:p-7"><BrandLogo size="md" dark/><p className="mt-6 text-xs text-white/60 leading-6">تواصل معنا مباشرة أو اترك رسالتك وسنرجع لك في أقرب وقت.</p>{settings.phone&&<a href={`tel:${settings.phone.replace(/\s/g,"")}`} dir="ltr" className="block mt-4 font-num font-bold text-lg text-left">{settings.phone}</a>}{settings.whatsapp&&<a href={buildWhatsAppUrl(settings.whatsapp,"مرحبًا Shirto Store")} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 bg-white text-ink px-4 py-2.5 text-xs font-extrabold"><WhatsAppIcon className="w-4 h-4"/>محادثة واتساب</a>}</div>
        {settings.address&&<div className="bg-white border border-ink/10 p-5"><p className="text-[10px] uppercase tracking-[.16em] font-extrabold text-muted">العنوان</p><p className="mt-2 text-sm font-bold leading-7">{settings.address}</p></div>}
        {settings.email&&<div className="bg-white border border-ink/10 p-5"><p className="text-[10px] uppercase tracking-[.16em] font-extrabold text-muted">البريد الإلكتروني</p><a href={`mailto:${settings.email}`} className="mt-2 block text-sm font-bold">{settings.email}</a></div>}
        {socials.length>0&&<div className="bg-white border border-ink/10 p-5"><p className="text-xs font-extrabold mb-3">تابعنا</p><div className="flex gap-2">{socials.map(({label,href,Icon})=><a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full border border-ink/10 flex items-center justify-center hover:bg-ink hover:text-white"><Icon className="w-4 h-4"/></a>)}</div></div>}
      </div>
      <ContactForm/>
    </section>
    <section className="bg-white py-14 sm:py-20" id="faq"><div className="shirto-container max-w-4xl"><p className="text-[10px] uppercase tracking-[.2em] text-accent font-extrabold">HELP CENTER</p><h2 className="serif-display text-3xl sm:text-4xl font-extrabold mt-2 mb-6">أسئلة شائعة</h2><FaqAccordion/></div></section>
  </>;
}
