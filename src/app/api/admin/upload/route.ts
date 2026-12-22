import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 7 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json(
      { ok: false, message: "سجّل دخولك للوحة الإدارة أولاً." },
      { status: 401 }
    );
  }

  try {
    const form = await request.formData();
    const files = form
      .getAll("files")
      .filter((value): value is File => value instanceof File);

    if (!files.length) {
      return Response.json(
        { ok: false, message: "اختر صورة أولاً." },
        { status: 400 }
      );
    }

    const urls: string[] = [];

    for (const file of files) {
      const ext = ALLOWED[file.type];
      if (!ext) {
        return Response.json(
          { ok: false, message: "صيغة الصورة غير مدعومة." },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_BYTES) {
        return Response.json(
          { ok: false, message: "حجم الصورة يتجاوز الحد المسموح (7MB)." },
          { status: 400 }
        );
      }

      const blob = await put(`products/${randomUUID()}.${ext}`, file, {
        access: "public",
        contentType: file.type,
      });

      urls.push(blob.url);
    }

    return Response.json({ ok: true, urls });
  } catch (error) {
    console.error("Upload error:", error);
    return Response.json(
      { ok: false, message: "تعذر رفع الصورة." },
      { status: 500 }
    );
  }
}
