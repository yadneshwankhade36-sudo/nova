import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type ShopParams = {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  rating?: string;
  inStock?: string;
  onSale?: string;
  sort?: string;
  page?: string;
};

const PAGE_SIZE = 12;

function orderByFor(sort?: string): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "price-asc": return { price: "asc" };
    case "price-desc": return { price: "desc" };
    case "newest": return { createdAt: "desc" };
    case "best": return { soldCount: "desc" };
    case "rating": return { rating: "desc" };
    default: return { isFeatured: "desc" };
  }
}

export async function getProducts(params: ShopParams) {
  const where: Prisma.ProductWhereInput = {};
  if (params.q) {
    where.OR = [
      { name: { contains: params.q } },
      { description: { contains: params.q } },
      { category: { name: { contains: params.q } } },
    ];
  }
  if (params.category) where.category = { slug: params.category };
  const min = params.min ? Number(params.min) : undefined;
  const max = params.max ? Number(params.max) : undefined;
  if (min !== undefined || max !== undefined) {
    where.price = {};
    if (min !== undefined) where.price.gte = Math.round(min * 100);
    if (max !== undefined) where.price.lte = Math.round(max * 100);
  }
  if (params.rating) where.rating = { gte: Number(params.rating) };
  if (params.inStock === "1") where.stock = { gt: 0 };
  const page = Math.max(1, Number(params.page) || 1);

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, category: true },
      orderBy: orderByFor(params.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  // shortcut: on-sale filtering is in memory (Prisma cannot compare two columns), so totals ignore it; upgrade when the catalogue gets large.
  const filtered = params.onSale === "1" ? items.filter((p) => p.price < p.originalPrice) : items;
  return { items: filtered, total, page, pageSize: PAGE_SIZE, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
      category: true,
      reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
}

export async function getRelatedProducts(categoryId: string, excludeId: string) {
  return prisma.product.findMany({
    where: { categoryId, id: { not: excludeId } },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    take: 4,
  });
}

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getSearchSuggestions(q: string) {
  if (!q.trim()) return [];
  return prisma.product.findMany({
    where: { name: { contains: q } },
    select: { name: true, slug: true },
    take: 6,
  });
}
