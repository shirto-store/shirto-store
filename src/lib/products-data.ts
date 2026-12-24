import type { ColorSwatch } from "./constants";

export type { ColorSwatch } from "./constants";

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  images: string[];
  colors: ColorSwatch[];
  sizes: string[];
  sizeStock?: Record<string, number>;
  variantStock?: Record<string, number>;
  badge: string | null;
  description: string;
  material: string;
  care: string;
  fitNote: string;
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  soldCount: number;
  rating: number;
  reviewsCount: number;
  sortOrder: number;
  stock: number;
  createdAt: string;
}

/** The store starts with an intentionally empty, owner-managed catalog. */
export const PRODUCTS: Product[] = [];

export function getStaticProductBySlug(slug: string) {
  return PRODUCTS.find((product) => product.slug === slug);
}
export function getSizeStock(
  product: Pick<Product, "sizes" | "stock" | "sizeStock">,
  size: string
): number {
  if (
    product.sizeStock &&
    Object.prototype.hasOwnProperty.call(product.sizeStock, size)
  ) {
    return Math.max(0, Number(product.sizeStock[size] ?? 0));
  }
  return Math.max(0, Number(product.stock ?? 0));
}

export function isProductOutOfStock(
  product: Pick<Product, "sizes" | "stock" | "sizeStock">
): boolean {
  if (product.sizeStock && Object.keys(product.sizeStock).length > 0) {
    const total = product.sizes.reduce(
      (sum, size) => sum + getSizeStock(product, size),
      0
    );
    return total <= 0;
  }
  return (product.stock ?? 0) <= 0;
}
