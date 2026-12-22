import { getAllProducts, getShippingZones, getStoreSettings } from "@/db/queries";
import SlideDeck from "@/components/deck/slide-deck";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings, zones] = await Promise.all([
    getAllProducts(),
    getStoreSettings(),
    getShippingZones(true),
  ]);
  return <SlideDeck products={products.filter((product) => product.stock > 0)} settings={settings} zones={zones} />;
}
