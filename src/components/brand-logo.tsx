import Link from "next/link";

export function BrandLogo({
  href = "/",
  size = "md",
  dark = false,
  className = "",
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  dark?: boolean;
  className?: string;
}) {
  const scale = size === "lg" ? "w-[62px] h-[62px]" : size === "sm" ? "w-[38px] h-[38px]" : "w-[48px] h-[48px]";
  const word = size === "lg" ? "text-[48px]" : size === "sm" ? "text-[31px]" : "text-[39px]";
  return (
    <Link href={href} className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="Shirto Store — الصفحة الرئيسية">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/shirto-monogram.svg"
        alt=""
        aria-hidden="true"
        className={`${scale} object-contain transition-transform duration-500 group-hover:rotate-[-5deg]`}
      />
      <span className="flex flex-col items-start -mr-1">
        <span className={`script-wordmark ${word} leading-[.72] ${dark ? "text-white" : "text-ink"}`}>Shirto</span>
        <span className="font-display text-[9px] tracking-[.31em] uppercase text-muted mt-[7px] mr-[2px]">STORE</span>
      </span>
    </Link>
  );
}
