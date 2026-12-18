import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getCart, cartTotals } from "@/lib/cart";
import { EmptyState } from "@/components/ui/empty-state";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = { title: "Checkout" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const [cart, addresses] = await Promise.all([
    getCart(),
    prisma.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { id: "desc" }] }),
  ]);
  const { count, subtotal } = cartTotals(cart);

  if (count === 0) {
    return (
      <div className="container-nova py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        <div className="mt-6">
          <EmptyState title="Nothing to check out" description="Your cart is empty." action={<Link href="/shop" className="btn-primary">Shop now</Link>} />
        </div>
      </div>
    );
  }

  const razorpayConfigured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && !process.env.RAZORPAY_KEY_ID.includes("xxxx"));

  return (
    <div className="container-nova py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-muted">Secure, server-validated order placement.</p>
      <div className="mt-6">
        <CheckoutForm
          addresses={addresses.map(({ id, fullName, mobile, email, line1, street, city, state, pincode }) => ({ id, fullName, mobile, email, line1, street, city, state, pincode }))}
          subtotal={subtotal}
          razorpayConfigured={razorpayConfigured}
        />
      </div>
    </div>
  );
}
