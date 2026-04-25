import "server-only";

import { ProductCategory } from "@/lib/types";
import {
  createProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductById,
  getProductBySlug,
  getProductReviews,
  listProducts,
  listProductsByCategory,
  listProductsWithFilters,
  listRecentInventoryMovements,
  seedCatalogProducts,
  updateProduct,
} from "@/lib/server/product-repository";

export const categories: Array<{ label: string; value: ProductCategory }> = [
  { label: "Suits", value: "suits" },
  { label: "Shirts", value: "shirts" },
  { label: "Outerwear", value: "outerwear" },
  { label: "Footwear", value: "footwear" },
];

export {
  createProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductById,
  getProductBySlug,
  getProductReviews,
  listProducts,
  listProductsByCategory,
  listProductsWithFilters,
  listRecentInventoryMovements,
  seedCatalogProducts,
  updateProduct,
};
