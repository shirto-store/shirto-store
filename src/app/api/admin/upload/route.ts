import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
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
    return Response.json({ ok: false, message: "سجّل دخولك للوحة الإدارة أولًا." }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((value): value is File => value instanceof File);
    if (!files.length) return Response.json({ ok: false, message: "اختار صورة الأول." }, { status: 400 });
    if (files.length > 8) return Response.json({ ok: false, message: "مسموح لحد 8 صور للموديل." }, { status: 400 });

    const directory = path.join(process.cwd(), "public", "uploads");
    await mkdir(directory, { recursive: true });
    const urls: string[] = [];

    for (const file of files) {
      const extension = ALLOWED[file.type];
      if (!extension) return Response.json({ ok: false, message: "نوع الصورة غير مدعوم. استخدم JPG أو PNG أو WebP." }, { status: 415 });
      if (file.size < 1 || file.size > MAX_FILE_BYTES) {
        return Response.json({ ok: false, message: "حجم كل صورة لازم يكون أقل من 7 ميجابايت." }, { status: 413 });
      }
      const filename = `${randomUUID()}.${extension}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(directory, filename), buffer, { flag: "wx" });
      urls.push(`/uploads/${filename}`);
    }

    return Response.json({ ok: true, urls });
  } catch (error) {
    console.error("Image upload failed:", error);
    return Response.json({ ok: false, message: "تعذّر رفع الصورة. جرّب ملفًا أصغر." }, { status: 500 });
  }
}
