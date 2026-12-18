import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getProducts } from "@/lib/products";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistProductIds } from "@/lib/wishlist";
import { ProductGrid } from "@/components/products/product-card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const [data, user] = await Promise.all([getProducts({ q: query, sort: "rating" }), getCurrentUser()]);
  const wishlistIds = user ? await getWishlistProductIds(user.id) : new Set<string>();

  return (
    <div className="container-nova py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Search</h1>
      <form action="/search" role="search" className="mt-5 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">Search products</label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="q" name="q" defaultValue={query} placeholder="Search products, categories, descriptions…" className="input !pl-11" autoFocus />
        </div>
        <button type="submit" className="btn-primary">Search</button>
      </form>

      {query && (
        <p className="mt-6 text-sm text-muted">
          {data.total} result{data.total === 1 ? "" : "s"} for &ldquo;<span className="font-medium text-ink">{query}</span>&rdquo;
        </p>
      )}

      <div className="mt-6">
        {query && data.items.length === 0 ? (
          <EmptyState
            title="No results found"
            description={`Nothing matched "${query}". Try a shorter word, a category name, or browse the shop.`}
            action={<Link href="/shop" className="btn-primary">Browse all products</Link>}
          />
        ) : query ? (
          <ProductGrid products={data.items} wishlistIds={wishlistIds} />
        ) : (
          <div className="rounded-xl2 border border-dashed border-ink/15 bg-white/60 px-6 py-14 text-center">
            <p className="text-sm text-muted">Start typing to search across products, categories and descriptions.</p>
          </div>
        )}
      </div>
    </div>
  );
}
