import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getProducts } from "@/lib/products";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistProductIds } from "@/lib/wishlist";
import { ProductGrid } from "@/components/products/product-card";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  return { title: category?.name ?? "Category" };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const [data, user] = await Promise.all([getProducts({ category: slug, sort: "featured" }), getCurrentUser()]);
  const wishlistIds = user ? await getWishlistProductIds(user.id) : new Set<string>();

  return (
    <div className="container-nova py-8">
      <header className="rounded-xl2 bg-ink px-6 py-12 text-white sm:px-10">
        <p className="text-xs uppercase tracking-[0.3em] text-white/60">Category</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{category.name}</h1>
        {category.description && <p className="mt-2 max-w-lg text-sm text-white/70">{category.description}</p>}
      </header>

      <div className="mt-8">
        {data.items.length === 0 ? (
          <EmptyState title="Nothing here yet" description="This category is being restocked. Check back soon." />
        ) : (
          <ProductGrid products={data.items} wishlistIds={wishlistIds} />
        )}
      </div>
    </div>
  );
}
