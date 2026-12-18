import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistProductIds } from "@/lib/wishlist";
import { ProductGrid } from "@/components/products/product-card";
import { SectionHeader } from "@/components/ui/section-header";
import { NewsletterForm } from "@/components/layout/newsletter-form";

export const dynamic = "force-dynamic";

const HERO_IMAGE = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1800&q=80&auto=format&fit=crop";

const productInclude = { images: { orderBy: { sortOrder: "asc" as const }, take: 1 }, category: true };

export default async function HomePage() {
  const user = await getCurrentUser();
  const wishlistIds = user ? await getWishlistProductIds(user.id) : new Set<string>();

  const [categories, featured, bestSellers, newArrivals, trending, recommended] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.product.findMany({ where: { isFeatured: true }, include: productInclude, take: 4 }),
    prisma.product.findMany({ where: { isBestSeller: true }, include: productInclude, orderBy: { soldCount: "desc" }, take: 4 }),
    prisma.product.findMany({ where: { isNewArrival: true }, include: productInclude, orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.product.findMany({ where: { isTrending: true }, include: productInclude, take: 4 }),
    prisma.product.findMany({ include: productInclude, orderBy: { rating: "desc" }, take: 4 }),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="container-nova pt-4 sm:pt-6">
        <div className="relative overflow-hidden rounded-xl2 bg-ink">
          <Image
            src={HERO_IMAGE}
            alt="Curated living space with premium home and lifestyle pieces"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-60"
          />
          <div className="relative z-10 flex min-h-[420px] flex-col items-start justify-center px-6 py-16 sm:min-h-[480px] sm:px-12 lg:px-16">
            <span className="chip mb-5 bg-white/10 text-white backdrop-blur">New season · 2026</span>
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Your Next Favourite.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
              Explore thoughtfully selected products designed for your everyday life.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-gold">
                Shop Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/categories" className="btn border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white hover:text-ink">
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-nova mt-14">
        <SectionHeader title="Shop by Category" subtitle="Six edits, one standard of quality." href="/categories" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.id} href={`/categories/${c.slug}`} className="group relative overflow-hidden rounded-xl2 bg-canvas">
              <div className="relative aspect-[4/5]">
                {c.image && (
                  <Image src={c.image} alt={c.name} fill sizes="(max-width: 640px) 50vw, 16vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <span className="absolute bottom-3 left-3 right-3 text-sm font-medium text-white">{c.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container-nova mt-14">
        <SectionHeader title="Featured Products" subtitle="Hand-picked by our buyers." href="/shop" />
        <ProductGrid products={featured} wishlistIds={wishlistIds} />
      </section>

      {/* Best sellers */}
      <section className="container-nova mt-14">
        <SectionHeader title="Best Sellers" subtitle="What India is buying right now." href="/shop?sort=best" />
        <ProductGrid products={bestSellers} wishlistIds={wishlistIds} />
      </section>

      {/* New arrivals */}
      <section className="container-nova mt-14">
        <SectionHeader title="New Arrivals" subtitle="Fresh in this week." href="/shop?sort=newest" />
        <ProductGrid products={newArrivals} wishlistIds={wishlistIds} />
      </section>

      {/* Trending */}
      <section className="container-nova mt-14">
        <SectionHeader title="Trending Products" subtitle="Moving fast across the store." href="/shop" />
        <ProductGrid products={trending} wishlistIds={wishlistIds} />
      </section>

      {/* Recommended */}
      <section className="container-nova mt-14">
        <SectionHeader title="Recommended For You" subtitle="Top rated across categories." href="/shop?sort=rating" />
        <ProductGrid products={recommended} wishlistIds={wishlistIds} />
      </section>

      {/* Newsletter CTA */}
      <section className="container-nova mt-16">
        <div className="rounded-xl2 bg-ink px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Get first access to new drops</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/70">Join the NOVA list for early access, quiet offers and considered edits. No noise.</p>
          <div className="mx-auto mt-6 max-w-md text-left [&_input]:text-ink [&_p]:text-white">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
