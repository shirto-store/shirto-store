"use client";

import { useState } from "react";

const FAQS = [
  { question: "إزاي أختار المقاس المناسب؟", answer: "اختار الموديل اللي يعجبك، وهتلاقي المقاسات المتاحة ووصف القصة في صفحة المنتج. لو محتار، ابعتلنا مقاساتك المعتادة من صفحة التواصل." },
  { question: "إيه طرق الدفع المتاحة؟", answer: "الدفع عند الاستلام متاح. لو محتاج تعرف تفاصيل وسيلة دفع أخرى، راسلنا قبل تأكيد الطلب." },
  { question: "قد إيه تكلفة الشحن؟", answer: "رسوم الشحن بتتحدد حسب المحافظة وبتظهر لك قبل تأكيد الطلب، وفيه جدول كامل بأسعار الشحن في خطوة التأكيد." },
  { question: "هل ممكن أستبدل أو أرجع المنتج؟", answer: "تواصل معنا أولًا برقم الطلب وحالة المنتج عشان نوضح لك الخيارات المتاحة وسياسة الاستبدال والاسترجاع الخاصة بالمتجر." },
];

export default function FaqAccordion() {
  const [open,setOpen]=useState(0);
  return <div className="border-t border-ink/10">{FAQS.map((item,index)=><div key={item.question} id={index === 2 ? "shipping" : index === 3 ? "returns" : undefined} className="border-b border-ink/10"><button type="button" aria-expanded={open===index} onClick={()=>setOpen(open===index?-1:index)} className="w-full flex items-center justify-between gap-4 py-4 text-right text-sm font-extrabold"><span>{item.question}</span><span className="text-xl font-normal">{open===index?"−":"+"}</span></button>{open===index&&<p className="pb-4 text-xs text-muted leading-7">{item.answer}</p>}</div>)}</div>;
}
