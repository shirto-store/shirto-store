import { getShippingZones, getStoreSettings } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const [zones, settings] = await Promise.all([getShippingZones(true), getStoreSettings()]);
  return Response.json({
    ok: true,
    zones,
    freeShippingLimit: settings.freeShippingLimit,
    currency: settings.currency,
  });
}
