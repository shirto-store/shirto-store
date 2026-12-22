import { db } from "@/db";
import { storeSettings } from "@/db/schema";
import { ensureDbReady, getStoreSettings } from "@/db/queries";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false }, { status: 401 });
  return Response.json({ ok: true, settings: await getStoreSettings() });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false, message: "سجّل دخولك أولًا." }, { status: 401 });
  try {
    await ensureDbReady();
    const body = await request.json();
    const allowed = ["storeName", "whatsapp", "phone", "email", "instagram", "facebook", "tiktok", "address", "shippingFee", "freeShippingLimit", "announcement"] as const;
    const rows = allowed.flatMap((key) => {
      if (body[key] === undefined) return [];
      let value = String(body[key]).trim().slice(0, key === "announcement" ? 180 : 300);
      if (key === "whatsapp" || key === "phone") value = value.replace(/[^\d+\s()-]/g, "");
      if (key === "shippingFee" || key === "freeShippingLimit") {
        const numeric = Math.max(0, Math.round(Number(value) || 0));
        value = String(Math.min(numeric, 10000000));
      }
      return [{ key, value }];
    });
    if (rows.length) {
      for (const row of rows) {
        await db.insert(storeSettings).values({ ...row, updatedAt: new Date() }).onConflictDoUpdate({
          target: storeSettings.key,
          set: { value: row.value, updatedAt: new Date() },
        });
      }
    }
    return Response.json({ ok: true, settings: await getStoreSettings() });
  } catch (error) {
    console.error("Store settings save failed:", error);
    return Response.json({ ok: false, message: "تعذّر حفظ الإعدادات." }, { status: 500 });
  }
}
