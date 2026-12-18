import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCart } from "@/lib/cart";
import { formatINR, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/money";
import { CartItemControls } from "@/components/cart/cart-item-controls";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Shopping Cart" };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cart = await getCart();
  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="container-nova py-10">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your cart</h1>
        <div className="mt-6">
          <EmptyState
            title="Your cart is empty"
            description="Find something you love and it will show up here."
            action={<Link href="/shop" className="btn-primary">Continue shopping</Link>}
          />
        </div>
      </div>
    );
  }

  const subtotal = items.reduce((s, i) => s + (i.product.price + (i.variant?.priceDelta ?? 0)) * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  return (
    <div className="container-nova py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your cart <span className="text-base font-normal text-muted">({items.length} item{items.length === 1 ? "" : "s"})</span></h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="space-y-4">
          {items.map((item) => {
            const price = item.product.price + (item.variant?.priceDelta ?? 0);
            const max = item.variant ? Math.min(item.variant.stock, item.product.stock) : item.product.stock;
            return (
              <li key={item.id} className="card flex gap-4 p-4">
                <Link href={`/products/${item.product.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-canvas sm:h-28 sm:w-24">
                  {item.product.images[0] && (
                    <Image src={item.product.images[0].url} alt={item.product.images[0].alt} fill sizes="96px" className="object-cover" />
                  )}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div>
                    <Link href={`/products/${item.product.slug}`} className="line-clamp-1 text-sm font-medium hover:underline">{item.product.name}</Link>
                    {item.variant && <p className="mt-0.5 text-xs text-muted">{item.variant.name}: {item.variant.value}</p>}
                    {item.product.stock <= 0 && <p className="mt-0.5 text-xs text-error">Out of stock - remove to continue</p>}
                    <p className="mt-1 text-sm font-semibold">{formatINR(price)}</p>
                  </div>
                  <CartItemControls itemId={item.id} quantity={item.quantity} max={max} />
                </div>
                <p className="hidden text-sm font-semibold sm:block">{formatINR(price * item.quantity)}</p>
              </li>
            );
          })}
        </ul>

        <aside className="card h-fit p-5 lg:sticky lg:top-32">
          <h2 className="text-base font-semibold">Order summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{shipping === 0 ? <span className="text-success">Free</span> : formatINR(shipping)}</dd></div>
            <div className="flex justify-between border-t border-ink/10 pt-2.5 text-base font-semibold"><dt>Total</dt><dd>{formatINR(subtotal + shipping)}</dd></div>
          </dl>
          {shipping > 0 && (
            <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs text-muted">
              Add {formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping.
            </p>
          )}
          <Link href="/checkout" className="btn-primary mt-5 w-full">
            Checkout <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/shop" className="btn-ghost mt-2 w-full text-sm">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
