import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getRecentMessages } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false }, { status: 401 });
  try {
    return Response.json({ ok: true, messages: await getRecentMessages() });
  } catch (error) {
    console.error("Admin messages read failed:", error);
    return Response.json({ ok: false, message: "تعذّر تحميل الرسائل." }, { status: 500 });
  }
}
