import type { Metadata } from "next";
import { getCategories, getProducts, type ShopParams } from "@/lib/products";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistProductIds } from "@/lib/wishlist";
import { ProductGrid } from "@/components/products/product-card";
import { ShopFilters } from "@/components/shop/shop-filters";
import { SortSelect } from "@/components/shop/sort-select";
import { Pagination } from "@/components/shop/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";

export const metadata: Metadata = { title: "Shop All" };
export const dynamic = "force-dynamic";

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopParams> }) {
  const params = await searchParams;
  const [categories, data, user] = await Promise.all([getCategories(), getProducts(params), getCurrentUser()]);
  const wishlistIds = user ? await getWishlistProductIds(user.id) : new Set<string>();

  return (
    <div className="container-nova py-8">
      <header className="mb-7">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {params.category ? categories.find((c) => c.slug === params.category)?.name ?? "Shop" : "Shop All"}
        </h1>
        <p className="mt-1 text-sm text-muted">{data.total} products · curated, quality-checked, ready to ship</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <ShopFilters categories={categories} minPrice={0} maxPrice={120000} />

        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-xs text-muted">
              Page {data.page} of {data.pages}
            </p>
            <SortSelect />
          </div>

          {data.items.length === 0 ? (
            <EmptyState
              title="No products match your filters"
              description="Try a different category, price range or clear the filters."
              action={<Link href="/shop" className="btn-primary">Clear filters</Link>}
            />
          ) : (
            <ProductGrid products={data.items} wishlistIds={wishlistIds} />
          )}

          <Pagination page={data.page} pages={data.pages} params={params} />
        </div>
      </div>
    </div>
  );
}
