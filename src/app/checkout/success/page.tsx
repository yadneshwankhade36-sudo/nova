import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatINR } from "@/lib/money";

export const metadata: Metadata = { title: "Order Confirmed" };
export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const user = await requireUser("/account/orders");
  const { order: orderNumber } = await searchParams;
  const order = orderNumber ? await prisma.order.findFirst({ where: { orderNumber, userId: user.id }, include: { items: true } }) : null;

  return (
    <div className="container-nova flex min-h-[60dvh] items-center justify-center py-10">
      <div className="card w-full max-w-lg p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Thank you for your order!</h1>
        {order ? (
          <>
            <p className="mt-2 text-sm text-muted">
              Order <span className="font-medium text-ink">{order.orderNumber}</span> has been placed successfully.
              {order.paymentMethod === "COD" ? " Pay cash when it arrives." : order.paymentStatus === "PAID" ? " Payment received." : ""}
            </p>
            <div className="mt-5 space-y-1.5 rounded-xl bg-canvas p-4 text-left text-sm">
              {order.items.map((i) => (
                <div key={i.id} className="flex justify-between gap-2">
                  <span className="line-clamp-1 text-muted">{i.name} × {i.quantity}</span>
                  <span>{formatINR(i.price * i.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-ink/10 pt-2 font-semibold">
                <span>Total</span>
                <span>{formatINR(order.total)}</span>
              </div>
            </div>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">Your order has been placed successfully.</p>
        )}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/account/orders" className="btn-primary">View my orders</Link>
          <Link href="/shop" className="btn-outline">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
