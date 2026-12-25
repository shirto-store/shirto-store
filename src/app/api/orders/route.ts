import { db } from "@/db";
import { ensureDbReady, getAllProducts, getShippingZones, getStoreSettings } from "@/db/queries";
import { orders, products } from "@/db/schema";
import { and, eq, gte, sql } from "drizzle-orm";
import { buildWhatsAppUrl, type OrderItem } from "@/lib/constants";

export const dynamic = "force-dynamic";

type IncomingItem = { slug?: string; size?: string; color?: string; qty?: number };

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const city = String(body.city || "").trim();
    const address = String(body.address || "").trim();
    const notes = body.notes ? String(body.notes).trim().slice(0, 500) : "";
    const rawItems: IncomingItem[] = Array.isArray(body.items) ? body.items : [];
    if (customerName.length < 2 || phone.replace(/\D/g, "").length < 8 || !city || address.length < 5 || !rawItems.length) {
      return Response.json({ ok: false, message: "اكتب اسمك ورقمك وعنوانك بالتفصيل وأضف قطعة للسلة." }, { status: 400 });
    }

    const [catalog, settings, zones] = await Promise.all([getAllProducts(), getStoreSettings(), getShippingZones(true)]);
    const zone = zones.find((item) => item.governorate === city);
    if (zones.length && !zone) {
      return Response.json({ ok: false, message: "اختر المحافظة من القائمة حتى نحسب الشحن بدقة." }, { status: 400 });
    }
    const items: OrderItem[] = [];
    for (const incoming of rawItems) {
      const product = catalog.find((item) => item.slug === incoming.slug);
      if (!product) continue;
      const qty = Math.max(1, Math.min(20, Math.round(Number(incoming.qty) || 1)));
      const size = String(incoming.size || product.sizes[0] || "");
      const color = String(incoming.color || product.colors[0]?.name || "");
      if (product.sizes.length && !product.sizes.includes(size)) {
        return Response.json({ ok: false, message: `المقاس ${size} غير متاح في ${product.name}.` }, { status: 400 });
      }
      if (product.colors.length && color && !product.colors.some((swatch) => swatch.name === color)) {
        return Response.json({ ok: false, message: `اللون المختار غير متاح في ${product.name}.` }, { status: 400 });
      }
      if (qty > product.stock) {
        return Response.json({ ok: false, message: `المتاح من ${product.name} هو ${product.stock} قطع فقط.` }, { status: 400 });
      }
      items.push({ slug: product.slug, name: product.name, price: product.price, size, color, qty, image: product.images[0] });
    }
    if (!items.length) return Response.json({ ok: false, message: "السلة فاضية أو المنتجات لم تعد متاحة." }, { status: 400 });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const zoneFee = zone ? zone.fee : settings.shippingFee;
    const shipping = zoneFee;
    const total = subtotal + shipping;
    const orderNumber = `SH-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    await ensureDbReady();
    await db.transaction(async (tx) => {
    for (const item of items) {
      const [current] = await tx
        .select({
          id: products.id,
          stock: products.stock,
          variantStock: products.variantStock,
        })
        .from(products)
        .where(eq(products.slug, item.slug));

      if (!current || Number(current.stock ?? 0) < item.qty) {
        throw new Error(`لم تعد الكمية المطلوبة من ${item.name} متاحة.`);
      }

      const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
      const vs: Record<string, number> = {
        ...((current.variantStock as Record<string, number> | null) ?? {}),
      };

      const cNorm = norm(item.color || "");
      const sNorm = norm(item.size || "");
      let matchedKey: string | null = null;

      if (cNorm && sNorm) {
        for (const key of Object.keys(vs)) {
          const parts = norm(key).split(/__|:/);
          if (parts.length === 2 && norm(parts[0]) === cNorm && norm(parts[1]) === sNorm) {
            matchedKey = key;
            break;
          }
        }
      }

      if (matchedKey) {
        const currentVarQty = Number(vs[matchedKey] ?? 0);
        if (currentVarQty < item.qty) {
          throw new Error(`لم تعد الكمية المطلوبة من ${item.name} متاحة.`);
        }
        vs[matchedKey] = currentVarQty - item.qty;
      }

      const [reserved] = await tx
        .update(products)
        .set({
          stock: sql`${products.stock} - ${item.qty}`,
          variantStock: vs,
        })
        .where(and(eq(products.id, current.id), gte(products.stock, item.qty)))
        .returning({ id: products.id });

      if (!reserved) {
        throw new Error(`لم تعد الكمية المطلوبة من ${item.name} متاحة.`);
      }
    }
      await tx.insert(orders).values({ orderNumber, customerName, phone, city, address, notes: notes || null, items, subtotal, shipping, total, status: "pending" });
    });

    const orderLines = items.map((item, index) => `${index + 1}. ${item.name} — ${item.size || "مقاس موحّد"} — ${item.color || ""} × ${item.qty} = ${item.price * item.qty} ${settings.currency}`).join("\n");
    const whatsappUrl = settings.whatsapp
      ? buildWhatsAppUrl(settings.whatsapp, `مرحبًا Shirto Store، أؤكد طلبي رقم ${orderNumber}\nالاسم: ${customerName}\nالموبايل: ${phone}\nالمحافظة: ${city}\nالعنوان: ${address}\n${notes ? `ملاحظات: ${notes}\n` : ""}———\n${orderLines}\n———\nالإجمالي: ${total} ${settings.currency} (الشحن ${shipping} ${settings.currency})\nالدفع عند الاستلام.`)
      : null;

    const whatsappMessage = `مرحبًا ${settings.storeName || "Shirto Store"}، أؤكد طلبي رقم ${orderNumber}\nالاسم: ${customerName}\nالموبايل: ${phone}\nالمحافظة: ${city}\nالعنوان: ${address}\n${notes ? `ملاحظات: ${notes}\n` : ""}———\n${orderLines}\n———\nالشحن (${city}): ${shipping} ${settings.currency}\nالإجمالي: ${total} ${settings.currency}\nالدفع عند الاستلام.`;
    return Response.json({ ok: true, orderNumber, subtotal, shipping, total, whatsappUrl, whatsappMessage, etaDays: zone?.etaDays || null });
  } catch (error) {
    console.error("Order creation failed:", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("لم تعد الكمية المطلوبة")) {
      return Response.json({ ok: false, message: "الكمية المطلوبة لم تعد متاحة. حدّث حقيبتك وحاول مرة أخرى." }, { status: 409 });
    }
    return Response.json({ ok: false, message: "حصلت مشكلة بسيطة في تسجيل الطلب. جرّب مرة ثانية." }, { status: 500 });
  }
}
