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
      <svg
        viewBox="0 0 160 160"
        fill="none"
        role="img"
        aria-labelledby="shirto-monogram-title"
        className={`${scale} shrink-0 transition-transform duration-300 group-hover:-rotate-6`}
      >
        <title id="shirto-monogram-title">Shirto monogram</title>
        <path d="M34 44 A62 62 0 0 1 128 40" stroke="#11110F" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M134 60 A62 62 0 0 1 48 132" stroke="#11110F" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M120 38 C104 20 50 20 36 42 C24 62 46 70 72 66 C96 62 114 72 98 94 C86 112 54 126 40 140" stroke="#11110F" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M120 38 C104 20 50 20 36 42 C24 62 46 70 72 66" stroke="#11110F" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 104 C50 100 100 100 146 104" stroke="#11110F" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col items-start -mr-1">
        <span className={`script-wordmark ${word} leading-[.72] ${dark ? "text-white" : "text-ink"}`}>Shirto</span>
        <span className="font-display text-[9px] tracking-[.31em] uppercase text-muted mt-[7px] mr-[2px]">STORE</span>
      </span>
    </Link>
  );
}
