import { db } from "@/db";
import { ensureDbReady, getStoreSettings } from "@/db/queries";
import { contactMessages } from "@/db/schema";
import { buildWhatsAppUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const topic = String(body.topic || "استفسار عام").trim().slice(0, 120);
    const message = String(body.message || "").trim().slice(0, 3000);
    if (name.length < 2 || phone.replace(/\D/g, "").length < 8 || message.length < 5) {
      return Response.json({ ok: false, message: "اكتب اسمك ورقم تليفون صحيح ورسالتك." }, { status: 400 });
    }
    const reference = `SH-M${Date.now().toString(36).toUpperCase()}`;
    await ensureDbReady();
    await db.insert(contactMessages).values({ reference, name, phone, topic, message });
    const settings = await getStoreSettings();
    return Response.json({
      ok: true,
      reference,
      whatsappUrl: settings.whatsapp ? buildWhatsAppUrl(settings.whatsapp, `مرحبًا Shirto Store، رسالتي رقم ${reference}\nالاسم: ${name}\nالموضوع: ${topic}\n${message}`) : null,
    });
  } catch (error) {
    console.error("Contact message failed:", error);
    return Response.json({ ok: false, message: "تعذّر إرسال الرسالة حاليًا. جرّب مرة أخرى." }, { status: 500 });
  }
}
