import "server-only";

import { Prisma } from "@prisma/client";
import { InventoryMovement, Product, ProductReview } from "@/lib/types";
import { productSeedData } from "@/lib/catalog-data";
import { ParsedProductInput } from "@/lib/server/product-schema";
import { prisma } from "@/lib/server/prisma";

type ProductRecord = Awaited<ReturnType<typeof prisma.product.findMany>>[number];

type ProductSort = "featured" | "price-asc" | "price-desc" | "newest";

type ProductFilters = {
  category?: Product["category"];
  query?: string;
  inStockOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
};

async function getReviewStatsMap(productIds: string[]) {
  if (productIds.length === 0) return new Map<string, { avgRating: number; reviewCount: number }>();

  const stats = await prisma.productReview.groupBy({
    by: ["productId"],
    where: { productId: { in: productIds } },
    _avg: { rating: true },
    _count: { id: true },
  });

  return new Map(
    stats.map((s) => [
      s.productId,
      { avgRating: s._avg.rating ?? 0, reviewCount: s._count.id },
    ]),
  );
}

function mapSeedProduct(record: (typeof productSeedData)[number]): Product {
  return {
    id: `seed-${record.slug}`,
    slug: record.slug,
    name: record.name,
    subtitle: record.subtitle,
    description: record.description,
    category: record.category,
    color: record.color,
    material: record.material,
    fit: record.fit,
    price: record.price,
    compareAtPrice: record.compareAtPrice,
    stock: record.stock,
    soldCount: 0,
    sizes: record.sizes,
    featured: record.featured,
    image: record.image,
    avgRating: 0,
    reviewCount: 0,
  };
}

function listSeedProductsWithFilters(filters: ProductFilters = {}): Product[] {
  const normalizedQuery = filters.query?.trim().toLowerCase();

  const sorted = [...productSeedData].sort((a, b) => {
    if (filters.sort === "price-asc") return a.price - b.price;
    if (filters.sort === "price-desc") return b.price - a.price;
    if (filters.sort === "newest") return 0;
    if (a.featured === b.featured) return 0;
    return a.featured ? -1 : 1;
  });

  return sorted
    .filter((item) => (filters.category ? item.category === filters.category : true))
    .filter((item) => (filters.inStockOnly ? item.stock > 0 : true))
    .filter((item) =>
      typeof filters.minPrice === "number" ? item.price >= filters.minPrice : true,
    )
    .filter((item) =>
      typeof filters.maxPrice === "number" ? item.price <= filters.maxPrice : true,
    )
    .filter((item) => {
      if (!normalizedQuery) return true;
      const haystack = [item.name, item.subtitle, item.description, item.material]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    })
    .map(mapSeedProduct);
}

function mapProduct(
  record: ProductRecord,
  reviewStats?: { avgRating: number; reviewCount: number },
): Product {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    subtitle: record.subtitle,
    description: record.description,
    category: record.category,
    color: record.color,
    material: record.material,
    fit: record.fit,
    price: record.price,
    compareAtPrice: record.compareAtPrice ?? undefined,
    stock: record.stock,
    soldCount: (record as { soldCount?: number }).soldCount ?? 0,
    sizes: record.sizes,
    featured: record.featured,
    image: record.image,
    avgRating: reviewStats?.avgRating ?? 0,
    reviewCount: reviewStats?.reviewCount ?? 0,
  };
}

function mapMovement(
  record: Awaited<ReturnType<typeof prisma.inventoryMovement.findMany>>[number] & {
    product: { name: string };
  },
): InventoryMovement {
  return {
    id: record.id,
    productId: record.productId,
    productName: record.product.name,
    type: record.type,
    quantityDelta: record.quantityDelta,
    stockBefore: record.stockBefore,
    stockAfter: record.stockAfter,
    actor: record.actor,
    reason: record.reason,
    orderId: record.orderId,
    createdAt: record.createdAt.toISOString(),
  };
}

export function mapReview(record: {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  createdAt: Date;
}): ProductReview {
  return {
    id: record.id,
    productId: record.productId,
    reviewerName: record.reviewerName,
    rating: record.rating,
    title: record.title,
    body: record.body,
    verified: record.verified,
    createdAt: record.createdAt.toISOString(),
  };
}

export async function listProducts() {
  try {
    const products = await prisma.product.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });
    const statsMap = await getReviewStatsMap(products.map((p) => p.id));
    return products.map((p) => mapProduct(p, statsMap.get(p.id)));
  } catch {
    return listSeedProductsWithFilters();
  }
}

export async function listProductsByCategory(category?: string) {
  return listProductsWithFilters({ category: category as Product["category"] | undefined });
}

export async function listProductsWithFilters(filters: ProductFilters = {}) {
  const where: Prisma.ProductWhereInput = {
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.inStockOnly ? { stock: { gt: 0 } } : {}),
    ...(typeof filters.minPrice === "number" || typeof filters.maxPrice === "number"
      ? {
          price: {
            ...(typeof filters.minPrice === "number" ? { gte: filters.minPrice } : {}),
            ...(typeof filters.maxPrice === "number" ? { lte: filters.maxPrice } : {}),
          },
        }
      : {}),
    ...(filters.query
      ? {
          OR: [
            { name: { contains: filters.query, mode: "insensitive" } },
            { subtitle: { contains: filters.query, mode: "insensitive" } },
            { description: { contains: filters.query, mode: "insensitive" } },
            { material: { contains: filters.query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    filters.sort === "price-asc"
      ? [{ price: "asc" }, { createdAt: "desc" }]
      : filters.sort === "price-desc"
        ? [{ price: "desc" }, { createdAt: "desc" }]
        : filters.sort === "newest"
          ? [{ createdAt: "desc" }]
          : [{ featured: "desc" }, { createdAt: "desc" }];

  try {
    const products = await prisma.product.findMany({ where, orderBy });
    const statsMap = await getReviewStatsMap(products.map((p) => p.id));
    return products.map((p) => mapProduct(p, statsMap.get(p.id)));
  } catch {
    return listSeedProductsWithFilters(filters);
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) return null;
    const statsMap = await getReviewStatsMap([product.id]);
    return mapProduct(product, statsMap.get(product.id));
  } catch {
    const fallback = productSeedData.find((item) => item.slug === slug);
    return fallback ? mapSeedProduct(fallback) : null;
  }
}

export async function getProductById(productId: string) {
  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return null;
    const statsMap = await getReviewStatsMap([product.id]);
    return mapProduct(product, statsMap.get(product.id));
  } catch {
    const fallback = productSeedData.find((item) => `seed-${item.slug}` === productId);
    return fallback ? mapSeedProduct(fallback) : null;
  }
}

export async function getFeaturedProducts() {
  try {
    const products = await prisma.product.findMany({
      where: { featured: true },
      orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }],
    });
    const statsMap = await getReviewStatsMap(products.map((p) => p.id));
    return products.map((p) => mapProduct(p, statsMap.get(p.id)));
  } catch {
    return listSeedProductsWithFilters({ sort: "featured" }).filter((item) => item.featured);
  }
}

export async function getProductReviews(productId: string) {
  try {
    const reviews = await prisma.productReview.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
    });
    return reviews.map(mapReview);
  } catch {
    return [];
  }
}

export async function createProduct(input: ParsedProductInput, actor = "admin") {
  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        slug: input.slug,
        name: input.name,
        subtitle: input.subtitle,
        description: input.description,
        category: input.category,
        color: input.color,
        material: input.material,
        fit: input.fit,
        price: input.price,
        compareAtPrice: input.compareAtPrice ?? null,
        stock: input.stock,
        sizes: input.sizes,
        featured: input.featured,
        image: input.image,
      },
    });

    const movement = await tx.inventoryMovement.create({
      data: {
        productId: product.id,
        type: "CREATE",
        quantityDelta: input.stock,
        stockBefore: 0,
        stockAfter: input.stock,
        actor,
        reason: "Initial product creation",
      },
      include: { product: { select: { name: true } } },
    });

    return { product, movement };
  });

  return {
    product: mapProduct(result.product, { avgRating: 0, reviewCount: 0 }),
    movement: mapMovement(result.movement),
  };
}

export async function updateProduct(productId: string, input: ParsedProductInput, actor = "admin") {
  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.product.findUnique({ where: { id: productId } });
    if (!existing) throw new Error("Product not found.");

    const product = await tx.product.update({
      where: { id: productId },
      data: {
        slug: input.slug,
        name: input.name,
        subtitle: input.subtitle,
        description: input.description,
        category: input.category,
        color: input.color,
        material: input.material,
        fit: input.fit,
        price: input.price,
        compareAtPrice: input.compareAtPrice ?? null,
        stock: input.stock,
        sizes: input.sizes,
        featured: input.featured,
        image: input.image,
      },
    });

    const stockDelta = input.stock - existing.stock;
    if (stockDelta === 0) return { product, movement: null };

    const movement = await tx.inventoryMovement.create({
      data: {
        productId: product.id,
        type: stockDelta > 0 ? "RESTOCK" : "ADJUSTMENT",
        quantityDelta: stockDelta,
        stockBefore: existing.stock,
        stockAfter: input.stock,
        actor,
        reason: "Admin stock update",
      },
      include: { product: { select: { name: true } } },
    });

    return { product, movement };
  });

  const statsMap = await getReviewStatsMap([result.product.id]);

  return {
    product: mapProduct(result.product, statsMap.get(result.product.id)),
    movement: result.movement ? mapMovement(result.movement) : null,
  };
}

export async function deleteProduct(productId: string) {
  await prisma.product.delete({ where: { id: productId } });
}

export async function seedCatalogProducts() {
  for (const product of productSeedData) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      create: {
        ...product,
        compareAtPrice: product.compareAtPrice ?? null,
        stock: product.stock,
      },
      update: {
        ...product,
        compareAtPrice: product.compareAtPrice ?? null,
        stock: product.stock,
      },
    });
  }
}

export async function listRecentInventoryMovements(limit = 30) {
  try {
    const movements = await prisma.inventoryMovement.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return movements.map(mapMovement);
  } catch {
    return [];
  }
}
