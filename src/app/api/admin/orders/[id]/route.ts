import { db } from "@/db";
import { orders } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
const VALID_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false }, { status: 401 });
  const { id: raw } = await context.params;
  const id = Number(raw);
  const body = await request.json();
  const status = String(body.status || "");
  if (!Number.isInteger(id) || !VALID_STATUSES.includes(status)) {
    return Response.json({ ok: false, message: "حالة الطلب غير صحيحة." }, { status: 400 });
  }
  const [updated] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
  if (!updated) return Response.json({ ok: false, message: "الطلب غير موجود." }, { status: 404 });
  return Response.json({ ok: true, order: updated });
}
