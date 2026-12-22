import { getAllProducts } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "all";
  const q = (searchParams.get("q") || "").trim().toLocaleLowerCase("ar");
  const sort = searchParams.get("sort") || "newest";
  let results = (await getAllProducts()).filter((product) => product.stock !== 0);

  if (category !== "all") results = results.filter((product) => product.category === category);
  if (q) {
    results = results.filter((product) =>
      [product.name, product.description, product.category, ...product.colors.map((color) => color.name)]
        .join(" ")
        .toLocaleLowerCase("ar")
        .includes(q)
    );
  }
  if (sort === "price-asc") results.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") results.sort((a, b) => b.price - a.price);
  else if (sort === "popular") results.sort((a, b) => b.soldCount - a.soldCount);
  else results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return Response.json({ products: results, total: results.length });
}
