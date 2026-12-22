import { db } from "@/db";
import { shippingZones } from "@/db/schema";
import { ensureDbReady, getShippingZones } from "@/db/queries";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false }, { status: 401 });
  return Response.json({ ok: true, zones: await getShippingZones(false) });
}

type IncomingZone = { id?: number; governorate?: string; fee?: number | string; etaDays?: string; active?: boolean };

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false, message: "سجّل دخولك أولًا." }, { status: 401 });
  try {
    await ensureDbReady();
    const body = await request.json();
    const incoming: IncomingZone[] = Array.isArray(body.zones) ? body.zones : [];
    if (!incoming.length) return Response.json({ ok: false, message: "لا توجد محافظات للحفظ." }, { status: 400 });

    for (const [index, zone] of incoming.entries()) {
      const governorate = String(zone.governorate || "").trim().slice(0, 60);
      if (governorate.length < 2) continue;
      const fee = Math.max(0, Math.min(100000, Math.round(Number(zone.fee) || 0)));
      const etaDays = String(zone.etaDays || "2-4").trim().slice(0, 20) || "2-4";
      const active = zone.active !== false;
      const id = Number(zone.id);
      if (Number.isInteger(id) && id > 0) {
        await db.update(shippingZones).set({ governorate, fee, etaDays, active, sortOrder: index + 1, updatedAt: new Date() }).where(eq(shippingZones.id, id));
      } else {
        await db.insert(shippingZones).values({ governorate, fee, etaDays, active, sortOrder: index + 1 }).onConflictDoUpdate({
          target: shippingZones.governorate,
          set: { fee, etaDays, active, sortOrder: index + 1, updatedAt: new Date() },
        });
      }
    }
    return Response.json({ ok: true, zones: await getShippingZones(false) });
  } catch (error) {
    console.error("Shipping zones save failed:", error);
    return Response.json({ ok: false, message: "تعذّر حفظ أسعار الشحن." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return Response.json({ ok: false, message: "محافظة غير صحيحة." }, { status: 400 });
  await db.delete(shippingZones).where(eq(shippingZones.id, id));
  return Response.json({ ok: true, zones: await getShippingZones(false) });
}
