import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };

export function SearchIcon(p: IconProps) { return <svg {...base} {...p}><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.4 4.4"/></svg>; }
export function HeartIcon({ filled, ...p }: IconProps & { filled?: boolean }) { return <svg {...base} fill={filled ? "currentColor" : "none"} {...p}><path d="M20.4 8.9c0 5.2-8.4 10.1-8.4 10.1S3.6 14.1 3.6 8.9A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8.4 1.9Z"/></svg>; }
export function BagIcon(p: IconProps) { return <svg {...base} {...p}><path d="M5.3 8h13.4l-.9 12H6.2L5.3 8Z"/><path d="M9 8V6.3a3 3 0 0 1 6 0V8"/></svg>; }
export function CloseIcon(p: IconProps) { return <svg {...base} {...p}><path d="m6 6 12 12M18 6 6 18"/></svg>; }
export function MenuIcon(p: IconProps) { return <svg {...base} {...p}><path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/></svg>; }
export function ArrowLeftIcon(p: IconProps) { return <svg {...base} {...p}><path d="M19 12H5m7 7-7-7 7-7"/></svg>; }
export function ArrowUpRightIcon(p: IconProps) { return <svg {...base} {...p}><path d="M7 17 17 7M7 7h10v10"/></svg>; }
export function PlusIcon(p: IconProps) { return <svg {...base} {...p}><path d="M12 5v14M5 12h14"/></svg>; }
export function MinusIcon(p: IconProps) { return <svg {...base} {...p}><path d="M5 12h14"/></svg>; }
export function CheckIcon(p: IconProps) { return <svg {...base} {...p}><path d="m4.5 12.5 5 5L20 7"/></svg>; }
export function UserIcon(p: IconProps) { return <svg {...base} {...p}><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>; }
export function TruckIcon(p: IconProps) { return <svg {...base} {...p}><path d="M2.5 6h12v11h-12zM14.5 10h4l3 3v4h-7"/><circle cx="6.5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>; }
export function ShieldIcon(p: IconProps) { return <svg {...base} {...p}><path d="M12 3 19 6v5c0 4.8-3.1 8.1-7 10-3.9-1.9-7-5.2-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/></svg>; }
export function FabricIcon(p: IconProps) { return <svg {...base} {...p}><path d="M4 5.5c2.5-2 5-2 8 0s5.5 2 8 0v13c-2.5 2-5 2-8 0s-5.5-2-8 0v-13Z"/><path d="M8 8v8m8-8v8"/></svg>; }
export function WhatsAppIcon(p: IconProps) { return <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2a9.9 9.9 0 0 0-8.5 15l-1 4.4 4.5-1.2A10 10 0 1 0 12 2Zm0 18a8.1 8.1 0 0 1-4.2-1.2l-.3-.2-2.7.7.7-2.6-.2-.4A8.1 8.1 0 1 1 12 20Zm4.5-6.1c-.2-.1-1.2-.6-1.4-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.7.8-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.5 7.5 0 0 1-1.4-1.8c-.2-.3 0-.4.1-.5l.4-.5.2-.4c.1-.1 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.1.9 2.2c.1.2 1.6 2.5 3.8 3.4 1.9.8 2.4.6 2.8.5.5-.1 1.2-.5 1.4-1 .2-.5.2-.9.2-1s-.2-.2-.4-.3Z"/></svg>; }
export function InstagramIcon(p: IconProps) { return <svg {...base} {...p}><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r=".8" fill="currentColor" stroke="none"/></svg>; }
export function FacebookIcon(p: IconProps) { return <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M13.4 21v-8h2.8l.4-3.2h-3.2V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.2V13H10v8h3.4Z"/></svg>; }
export function TikTokIcon(p: IconProps) { return <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M15.7 3c.3 2.2 1.5 3.5 3.6 3.7v3.2a8.2 8.2 0 0 1-3.6-1v6.7a5.4 5.4 0 1 1-5.4-5.4c.4 0 .8 0 1.2.1v3.4a2.4 2.4 0 1 0 1.2 2.1V3h3Z"/></svg>; }
