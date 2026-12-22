import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAdminOverview } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false }, { status: 401 });
  try {
    return Response.json({ ok: true, ...(await getAdminOverview()) });
  } catch (error) {
    console.error("Admin overview failed:", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
