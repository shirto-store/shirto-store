import { FabricIcon, ShieldIcon, TruckIcon } from "./brand-icons";

const FEATURES = [
  { Icon: FabricIcon, title: "اختيارات منتقاة", subtitle: "تفاصيل تصنع الفرق" },
  { Icon: TruckIcon, title: "توصيل موثوق", subtitle: "حتى باب بيتك" },
  { Icon: ShieldIcon, title: "تجربة تسوق آمنة", subtitle: "دفع مريح عند الاستلام" },
];

export default function TrustBar() {
  return (
    <section className="bg-paper border-y border-ink/10">
      <div className="shirto-container py-6 sm:py-8 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-4">
        {FEATURES.map(({ Icon, title, subtitle }, index) => <div key={title} className={`flex items-center justify-center sm:justify-start gap-3 ${index !== 0 ? "sm:border-r sm:border-ink/10 sm:pr-5" : ""}`}><span className="w-10 h-10 rounded-full bg-warm flex items-center justify-center"><Icon className="w-[18px] h-[18px]"/></span><div><h3 className="text-xs font-extrabold">{title}</h3><p className="mt-1 text-[10px] text-muted">{subtitle}</p></div></div>)}
      </div>
    </section>
  );
}
