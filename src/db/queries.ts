import { asc, desc, eq, sql } from "drizzle-orm";
import { db, pool } from "@/db";
import {
  adminSessions,
  adminUsers,
  contactMessages,
  orders,
  products,
  shippingZones,
  storeSettings,
} from "@/db/schema";
import {
  DEFAULT_SETTINGS,
  DEFAULT_SHIPPING_ZONES,
  type ShippingZone,
  type StoreSettings,
} from "@/lib/constants";
import type { Product } from "@/lib/products-data";

let initPromise: Promise<void> | null = null;

async function createTablesIfMissing() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id serial PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      name text NOT NULL,
      category text NOT NULL,
      price integer NOT NULL,
      old_price integer,
      images jsonb NOT NULL DEFAULT '[]'::jsonb,
      colors jsonb NOT NULL DEFAULT '[]'::jsonb,
      sizes jsonb NOT NULL DEFAULT '[]'::jsonb,
      badge text,
      description text NOT NULL DEFAULT '',
      material text NOT NULL DEFAULT '',
      care text NOT NULL DEFAULT '',
      fit_note text NOT NULL DEFAULT '',
      featured boolean NOT NULL DEFAULT false,
      best_seller boolean NOT NULL DEFAULT false,
      is_new boolean NOT NULL DEFAULT false,
      sold_count integer NOT NULL DEFAULT 0,
      rating double precision NOT NULL DEFAULT 0,
      reviews_count integer NOT NULL DEFAULT 0,
      sort_order integer NOT NULL DEFAULT 0,
      stock integer NOT NULL DEFAULT 0,
      variant_stock jsonb NOT NULL DEFAULT '{}'::jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    ALTER TABLE products ADD COLUMN IF NOT EXISTS stock integer NOT NULL DEFAULT 0;
    ALTER TABLE products ADD COLUMN IF NOT EXISTS variant_stock jsonb NOT NULL DEFAULT '{}'::jsonb;
    CREATE TABLE IF NOT EXISTS orders (
      id serial PRIMARY KEY,
      order_number text NOT NULL UNIQUE,
      customer_name text NOT NULL,
      phone text NOT NULL,
      city text NOT NULL,
      address text NOT NULL,
      notes text,
      items jsonb NOT NULL,
      subtotal integer NOT NULL,
      shipping integer NOT NULL,
      total integer NOT NULL,
      status text NOT NULL DEFAULT 'pending',
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS contact_messages (
      id serial PRIMARY KEY,
      reference text NOT NULL UNIQUE,
      name text NOT NULL,
      phone text NOT NULL,
      topic text NOT NULL,
      message text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS admin_users (
      id serial PRIMARY KEY,
      username text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      password_salt text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS admin_sessions (
      id serial PRIMARY KEY,
      token_hash text NOT NULL UNIQUE,
      expires_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS store_settings (
      key text PRIMARY KEY,
      value text NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS shipping_zones (
      id serial PRIMARY KEY,
      governorate text NOT NULL UNIQUE,
      fee integer NOT NULL DEFAULT 0,
      eta_days text NOT NULL DEFAULT '2-4',
      active boolean NOT NULL DEFAULT true,
      sort_order integer NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  const zoneCount = await pool.query<{ c: number }>("SELECT COUNT(*)::int AS c FROM shipping_zones");
  if (Number(zoneCount.rows[0]?.c ?? 0) === 0) {
    for (const [index, zone] of DEFAULT_SHIPPING_ZONES.entries()) {
      await pool.query(
        "INSERT INTO shipping_zones (governorate, fee, eta_days, sort_order) VALUES ($1, $2, $3, $4) ON CONFLICT (governorate) DO NOTHING",
        [zone.governorate, zone.fee, zone.etaDays, index + 1]
      );
    }
  }

  const defaults = Object.entries(DEFAULT_SETTINGS);
  for (const [key, value] of defaults) {
    await pool.query(
      "INSERT INTO store_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
      [key, String(value)]
    );
  }
}

export function ensureDbReady(): Promise<void> {
  if (!initPromise) {
    initPromise = createTablesIfMissing().catch((error) => {
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}

type ProductRow = typeof products.$inferSelect;

function normalizeVariantStock(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const num = Number(value);
    if (Number.isFinite(num) && num >= 0) {
      result[key] = Math.floor(num);
    }
  }
  return result;
}

function rowToProduct(row: ProductRow): Product {
  const rawVariantStock =
    (row as ProductRow & { variantStock?: unknown; variant_stock?: unknown }).variantStock ??
    (row as ProductRow & { variantStock?: unknown; variant_stock?: unknown }).variant_stock;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    price: row.price,
    oldPrice: row.oldPrice ?? null,
    images: row.images ?? [],
    colors: row.colors ?? [],
    sizes: row.sizes ?? [],
    badge: row.badge ?? null,
    description: row.description ?? "",
    material: row.material ?? "",
    care: row.care ?? "",
    fitNote: row.fitNote ?? "",
    featured: row.featured,
    bestSeller: row.bestSeller,
    isNew: row.isNew,
    soldCount: row.soldCount,
    rating: row.rating,
    reviewsCount: row.reviewsCount,
    sortOrder: row.sortOrder,
    stock: row.stock,
    variantStock: normalizeVariantStock(rawVariantStock),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    await ensureDbReady();
    const rows = await db.select().from(products).orderBy(asc(products.sortOrder), desc(products.createdAt));
    return rows.map(rowToProduct);
  } catch (error) {
    console.error("Could not load Shirto catalog:", error);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await ensureDbReady();
  const [row] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return row ? rowToProduct(row) : null;
}

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    await ensureDbReady();
    const rows = await db.select().from(storeSettings);
    const values = new Map(rows.map((row) => [row.key, row.value]));
    const numberValue = (key: keyof StoreSettings, fallback: number) => {
      const value = Number(values.get(key));
      return Number.isFinite(value) && value >= 0 ? value : fallback;
    };
    return {
      storeName: values.get("storeName") || DEFAULT_SETTINGS.storeName,
      whatsapp: values.get("whatsapp") || "",
      phone: values.get("phone") || "",
      email: values.get("email") || "",
      instagram: values.get("instagram") || "",
      facebook: values.get("facebook") || "",
      tiktok: values.get("tiktok") || "",
      address: values.get("address") || "",
      shippingFee: numberValue("shippingFee", DEFAULT_SETTINGS.shippingFee),
      freeShippingLimit: numberValue("freeShippingLimit", DEFAULT_SETTINGS.freeShippingLimit),
      announcement: values.get("announcement") || DEFAULT_SETTINGS.announcement,
      currency: values.get("currency") || DEFAULT_SETTINGS.currency,
    };
  } catch (error) {
    console.error("Could not load Shirto settings:", error);
    return DEFAULT_SETTINGS;
  }
}

export async function getShippingZones(onlyActive = false): Promise<ShippingZone[]> {
  try {
    await ensureDbReady();
    const rows = await db.select().from(shippingZones).orderBy(asc(shippingZones.sortOrder), asc(shippingZones.id));
    const zones = rows.map((row) => ({
      id: row.id,
      governorate: row.governorate,
      fee: row.fee,
      etaDays: row.etaDays,
      active: row.active,
      sortOrder: row.sortOrder,
    }));
    return onlyActive ? zones.filter((zone) => zone.active) : zones;
  } catch (error) {
    console.error("Could not load shipping zones:", error);
    return DEFAULT_SHIPPING_ZONES.map((zone, index) => ({ id: index + 1, active: true, sortOrder: index + 1, ...zone }));
  }
}

export async function getAdminOverview() {
  await ensureDbReady();
  const [productCount, orderCount, messageCount, revenue] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(products),
    db.select({ count: sql<number>`count(*)::int` }).from(orders),
    db.select({ count: sql<number>`count(*)::int` }).from(contactMessages),
    db.select({ total: sql<number>`coalesce(sum(total), 0)::int` }).from(orders).where(eq(orders.status, "delivered")),
  ]);
  return {
    products: Number(productCount[0]?.count ?? 0),
    orders: Number(orderCount[0]?.count ?? 0),
    messages: Number(messageCount[0]?.count ?? 0),
    revenue: Number(revenue[0]?.total ?? 0),
  };
}

export async function getRecentOrders(limit = 30) {
  await ensureDbReady();
  return db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);
}

export async function getRecentMessages(limit = 30) {
  await ensureDbReady();
  return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(limit);
}

export async function hasAdminUser() {
  await ensureDbReady();
  const [row] = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
  return Boolean(row);
}

export async function getSessionByHash(tokenHash: string) {
  await ensureDbReady();
  const [session] = await db
    .select()
    .from(adminSessions)
    .where(eq(adminSessions.tokenHash, tokenHash))
    .limit(1);
  if (!session || session.expiresAt.getTime() < Date.now()) return null;
  return session;
}
