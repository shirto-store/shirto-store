import { db } from "@/db";
import { products } from "@/db/schema";
import { ensureDbReady } from "@/db/queries";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { CATEGORIES, COMMON_SIZES } from "@/lib/constants";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

function productFields(input: Record<string, unknown>) {
  const name = String(input.name || "").trim().slice(0, 160);
  const category = String(input.category || "other");
  const price = Math.round(Number(input.price));
  const oldPriceValue = Number(input.oldPrice);
  if (name.length < 2) throw new Error("اكتب اسم الموديل الأول.");
  if (!Number.isFinite(price) || price < 0) throw new Error("السعر غير صحيح.");
  if (!CATEGORIES.some((item) => item.key === category)) throw new Error("اختار تصنيف صحيح.");
  const rawColors = Array.isArray(input.colors) ? input.colors : [];
  const colors = rawColors.filter((color): color is { name: string; hex: string } => {
    if (!color || typeof color !== "object") return false;
    const item = color as Record<string, unknown>;
    return typeof item.name === "string" && typeof item.hex === "string" && /^#[0-9a-f]{6}$/i.test(item.hex);
  }).slice(0, 12);
  const images = (Array.isArray(input.images) ? input.images : []).filter((image): image is string => typeof image === "string" && image.length < 1500).slice(0, 8);
  if (images.length === 0) throw new Error("لازم يفضل للموديل صورة واحدة على الأقل.");
  const sizes = (Array.isArray(input.sizes) ? input.sizes : [])
    .filter((size): size is string => typeof size === "string" && size.trim().length > 0)
    .map((size) => size.trim().slice(0, 20)).slice(0, 12);
const rawVariantStock =
    input.variantStock && typeof input.variantStock === "object"
      ? (input.variantStock as Record<string, unknown>)
      : {};
  const variantStock: Record<string, number> = {};
  for (const [key, value] of Object.entries(rawVariantStock)) {
    const cleanKey = String(key).trim();
    if (!cleanKey) continue;
    const num = Number(value);
    variantStock[cleanKey] = Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
  }
  const variantSum = Object.values(variantStock).reduce((sum, n) => sum + n, 0);
  const fallbackStock = Number(input.stock);
  const stock =
    Object.keys(variantStock).length > 0
      ? variantSum
      : Number.isFinite(fallbackStock) && fallbackStock > 0
        ? Math.round(fallbackStock)
        : 0;
  return {
    slug: (() => { const value = String(input.slug || "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 100); return value || `shirto-${Date.now()}`; })(),
    name,
    category,
    price,
    oldPrice: Number.isFinite(oldPriceValue) && oldPriceValue > price ? Math.round(oldPriceValue) : null,
    images: (Array.isArray(input.images) ? input.images : []).filter((image): image is string => typeof image === "string" && image.length < 1500).slice(0, 8),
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
    sortOrder: Math.max(0, Math.round(Number(input.sortOrder) || 0)),
    stock,
variantStock,
  };
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false, message: "سجّل دخولك أولًا." }, { status: 401 });
  try {
    await ensureDbReady();
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id < 1) return Response.json({ ok: false, message: "موديل غير صحيح." }, { status: 400 });
    const body = await request.json();
    const [updated] = await db.update(products).set(productFields(body)).where(eq(products.id, id)).returning();
    if (!updated) return Response.json({ ok: false, message: "الموديل مش موجود." }, { status: 404 });
    return Response.json({ ok: true, product: updated });
  } catch (error) {
    return Response.json({ ok: false, message: error instanceof Error ? error.message : "تعذّر تعديل الموديل." }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) return Response.json({ ok: false, message: "سجّل دخولك أولًا." }, { status: 401 });
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return Response.json({ ok: false, message: "موديل غير صحيح." }, { status: 400 });
  const [deleted] = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
  if (!deleted) return Response.json({ ok: false, message: "الموديل مش موجود." }, { status: 404 });
  return Response.json({ ok: true });
}
