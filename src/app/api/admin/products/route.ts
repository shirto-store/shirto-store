import { db } from "@/db";
import { products } from "@/db/schema";
import { ensureDbReady } from "@/db/queries";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllProducts } from "@/db/queries";
import { CATEGORIES, COMMON_SIZES } from "@/lib/constants";

export const dynamic = "force-dynamic";

function unauthorized() {
  return Response.json({ ok: false, message: "سجّل دخولك للوحة الإدارة أولًا." }, { status: 401 });
}

function cleanProduct(input: Record<string, unknown>, currentCount: number) {
  const name = String(input.name || "").trim().slice(0, 160);
  const category = String(input.category || "other");
  const price = Math.round(Number(input.price));
  const oldPriceValue = Number(input.oldPrice);
  const stock = Math.max(0, Math.round(Number(input.stock) || 0));
  const images = Array.isArray(input.images)
    ? input.images.filter((image): image is string => typeof image === "string" && image.length < 1500).slice(0, 8)
    : [];
  const sizes = Array.isArray(input.sizes)
    ? input.sizes.filter((size): size is string => typeof size === "string" && size.trim().length > 0).map((size) => size.trim().slice(0, 20)).slice(0, 12)
    : [];
  if (images.length === 0) throw new Error("ارفع صورة واحدة على الأقل للموديل.");
  const colors = Array.isArray(input.colors)
    ? input.colors.filter((color): color is { name: string; hex: string } => {
        if (!color || typeof color !== "object") return false;
        const swatch = color as Record<string, unknown>;
        return typeof swatch.name === "string" && typeof swatch.hex === "string" && /^#[0-9a-f]{6}$/i.test(swatch.hex);
      }).slice(0, 12)
    : [];

  if (name.length < 2) throw new Error("اكتب اسم الموديل الأول.");
  if (!Number.isFinite(price) || price < 0 || price > 100_000_000) throw new Error("السعر غير صحيح.");
  if (!CATEGORIES.some((item) => item.key === category)) throw new Error("اختار تصنيف صحيح.");
  for (const size of sizes) {
    if (size.length > 20) throw new Error("اسم المقاس طويل جدًا.");
  }
  const suppliedSlug = String(input.slug || "").trim().toLowerCase();
  const cleanSlug = suppliedSlug.replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
  const slug = cleanSlug || `shirto-${Date.now()}`;

  return {
    slug,
    name,
    category,
    price,
    oldPrice: Number.isFinite(oldPriceValue) && oldPriceValue > price ? Math.round(oldPriceValue) : null,
    images,
    colors,
    sizes: sizes.length ? sizes : [...COMMON_SIZES],
    badge: String(input.badge || "").trim().slice(0, 50) || null,
    description: String(input.description || "").trim().slice(0, 3000),
    material: String(input.material || "").trim().slice(0, 500),
    care: String(input.care || "").trim().slice(0, 500),
    fitNote: String(input.fitNote || "").trim().slice(0, 500),
    featured: Boolean(input.featured),
    bestSeller: Boolean(input.bestSeller),
    isNew: Boolean(input.isNew),
    soldCount: Math.max(0, Math.round(Number(input.soldCount) || 0)),
    rating: 0,
    reviewsCount: 0,
    sortOrder: Math.max(0, Math.round(Number(input.sortOrder) || currentCount + 1)),
    stock,
  };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  return Response.json({ ok: true, products: await getAllProducts() });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  try {
    await ensureDbReady();
    const body = await request.json();
    const all = await getAllProducts();
    const item = cleanProduct(body, all.length);
    const [created] = await db.insert(products).values(item).returning();
    return Response.json({ ok: true, product: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذّر حفظ الموديل.";
    const duplicate = message.toLowerCase().includes("duplicate") || message.includes("products_slug");
    return Response.json(
      { ok: false, message: duplicate ? "الرابط المختصر مستخدم من قبل، غيّره وجرب تاني." : message },
      { status: 400 }
    );
  }
}
