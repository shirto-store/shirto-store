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
