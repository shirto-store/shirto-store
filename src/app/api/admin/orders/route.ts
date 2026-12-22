import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getRecentOrders } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false }, { status: 401 });
  try {
    return Response.json({ ok: true, orders: await getRecentOrders() });
  } catch (error) {
    console.error("Admin orders read failed:", error);
    return Response.json({ ok: false, message: "تعذّر تحميل الطلبات." }, { status: 500 });
  }
}
