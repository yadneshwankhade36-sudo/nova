import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatINR } from "@/lib/money";
import { AddToCartButton } from "@/components/products/add-to-cart-button";
import { WishlistButton } from "@/components/products/wishlist-button";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Wishlist" };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await requireUser("/wishlist");
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId: user.id },
    include: { items: { include: { product: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } } }, orderBy: { createdAt: "desc" } } },
  });
  const items = wishlist?.items ?? [];

  return (
    <div className="container-nova py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Wishlist</h1>

      {items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it here for later."
            action={<Link href="/shop" className="btn-primary">Explore products</Link>}
          />
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ product }) => (
            <li key={product.id} className="card flex gap-4 p-4">
              <Link href={`/products/${product.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-canvas">
                {product.images[0] && <Image src={product.images[0].url} alt={product.images[0].alt} fill sizes="80px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <Link href={`/products/${product.slug}`} className="line-clamp-1 text-sm font-medium hover:underline">{product.name}</Link>
                  <p className="mt-1 text-sm font-semibold">{formatINR(product.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <AddToCartButton productId={product.id} outOfStock={product.stock <= 0} className="btn-outline !px-4 !py-1.5 text-xs" label="Add to cart" />
                  <WishlistButton productId={product.id} wishlisted className="!bg-canvas !p-2 !shadow-none" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
