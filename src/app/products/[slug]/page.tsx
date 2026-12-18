import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistProductIds } from "@/lib/wishlist";
import { discountPercent, formatINR } from "@/lib/money";
import { Stars } from "@/components/ui/stars";
import { ProductGallery } from "@/components/products/product-gallery";
import { PurchasePanel } from "@/components/products/purchase-panel";
import { WishlistButton } from "@/components/products/wishlist-button";
import { ReviewForm } from "@/components/products/review-form";
import { ProductGrid } from "@/components/products/product-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return { title: product?.name ?? "Product", description: product?.description.slice(0, 150) };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const user = await getCurrentUser();
  const [wishlistIds, related] = await Promise.all([
    user ? getWishlistProductIds(user.id) : Promise.resolve(new Set<string>()),
    getRelatedProducts(product.categoryId, product.id),
  ]);

  const off = discountPercent(product.price, product.originalPrice);

  return (
    <div className="container-nova py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/categories/${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />

        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-muted">{product.category.name}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-4">
            <Stars rating={product.rating} count={product.reviewCount} />
            <span className={`text-xs font-medium ${product.stock > 0 ? "text-success" : "text-error"}`}>
              {product.stock > 0 ? `In stock${product.stock < 10 ? ` · only ${product.stock} left` : ""}` : "Out of stock"}
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">{formatINR(product.price)}</span>
            {off > 0 && (
              <>
                <span className="text-base text-muted line-through">{formatINR(product.originalPrice)}</span>
                <span className="chip bg-success/10 text-success">{off}% off</span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-muted">Inclusive of all taxes · Free shipping above ₹999</p>

          <p className="mt-5 text-sm leading-relaxed text-ink/80">{product.description}</p>

          <div className="mt-6">
            <PurchasePanel productId={product.id} variants={product.variants} stock={product.stock} />
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-muted">
            <WishlistButton productId={product.id} wishlisted={wishlistIds.has(product.id)} className="!bg-canvas !shadow-none" />
            Save for later
          </div>

          <ul className="mt-6 grid gap-3 rounded-xl2 border border-ink/10 bg-white p-4 text-sm sm:grid-cols-3">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 shrink-0 text-gold" /> Fast delivery</li>
            <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4 shrink-0 text-gold" /> 7-day returns</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-gold" /> Secure checkout</li>
          </ul>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="text-lg font-semibold">Customer reviews</h2>
          {product.reviews.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No reviews yet. Be the first to share your experience.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {product.reviews.map((r) => (
                <li key={r.id} className="card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{r.user.name}</p>
                    <Stars rating={r.rating} />
                  </div>
                  {r.title && <p className="mt-2 text-sm font-medium">{r.title}</p>}
                  {r.comment && <p className="mt-1 text-sm text-muted">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="mb-3 text-lg font-semibold">Write a review</h2>
          <ReviewForm productId={product.id} signedIn={Boolean(user)} />
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-lg font-semibold">You may also like</h2>
          <ProductGrid products={related} wishlistIds={wishlistIds} />
        </section>
      )}
    </div>
  );
}
