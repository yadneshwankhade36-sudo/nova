import Image from "next/image";
import Link from "next/link";
import type { Product, ProductImage, Category } from "@prisma/client";
import { discountPercent, formatINR } from "@/lib/money";
import { Stars } from "@/components/ui/stars";
import { WishlistButton } from "@/components/products/wishlist-button";
import { AddToCartButton } from "@/components/products/add-to-cart-button";

type CardProduct = Product & { images: ProductImage[]; category?: Category | null };

export function ProductCard({ product, wishlisted = false }: { product: CardProduct; wishlisted?: boolean }) {
  const off = discountPercent(product.price, product.originalPrice);
  const image = product.images[0];

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl2 border border-ink/5 bg-white shadow-card transition-shadow hover:shadow-lg">
      <div className="absolute right-3 top-3 z-10">
        <WishlistButton productId={product.id} wishlisted={wishlisted} />
      </div>

      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-canvas">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted">No image</div>
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {off > 0 && <span className="chip bg-ink text-white">{off}% off</span>}
          {product.isNewArrival && <span className="chip bg-gold text-ink">New</span>}
        </div>
        {product.stock <= 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
            <span className="chip bg-ink text-white">Out of stock</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {product.category && (
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted">{product.category.name}</span>
        )}
        <Link href={`/products/${product.slug}`} className="line-clamp-1 text-sm font-medium hover:underline">
          {product.name}
        </Link>
        <Stars rating={product.rating} count={product.reviewCount} />
        <div className="flex items-baseline gap-2">
          <span className="text-base font-semibold">{formatINR(product.price)}</span>
          {off > 0 && <span className="text-xs text-muted line-through">{formatINR(product.originalPrice)}</span>}
        </div>
        <div className="mt-2">
          <AddToCartButton productId={product.id} outOfStock={product.stock <= 0} className="btn-outline w-full !py-2 text-xs" label="Quick Add" />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, wishlistIds }: { products: CardProduct[]; wishlistIds?: Set<string> }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} wishlisted={wishlistIds?.has(p.id)} />
      ))}
    </div>
  );
}
