import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatINR } from "@/lib/money";
import { OrderStatusBadge, STATUS_LABELS } from "@/components/account/order-status-badge";
import { CancelOrderButton } from "@/components/account/cancel-order-button";

export const metadata: Metadata = { title: "Order Details" };
export const dynamic = "force-dynamic";

const FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser("/account/orders");
  const order = await prisma.order.findFirst({ where: { id, userId: user.id }, include: { items: true, payments: true } });
  if (!order) notFound();

  const stepIndex = FLOW.indexOf(order.status);
  const cancellable = ["PENDING", "CONFIRMED", "PROCESSING"].includes(order.status);

  return (
    <div className="space-y-5">
      <Link href="/account/orders" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
        <ArrowLeft className="h-3 w-3" /> All orders
      </Link>

      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Order {order.orderNumber}</h2>
            <p className="mt-0.5 text-xs text-muted">
              Placed {new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <span className={`chip ${order.paymentStatus === "PAID" ? "bg-success/10 text-success" : "bg-ink/5 text-ink/70"}`}>
              {order.paymentMethod} · {order.paymentStatus}
            </span>
          </div>
        </div>

        {stepIndex >= 0 && (
          <ol className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs">
            {FLOW.map((s, i) => (
              <li key={s} className={`flex items-center gap-1.5 ${i <= stepIndex ? "font-medium text-ink" : "text-muted"}`}>
                <span className={`h-2 w-2 rounded-full ${i <= stepIndex ? "bg-gold" : "bg-ink/15"}`} />
                {STATUS_LABELS[s]}
              </li>
            ))}
          </ol>
        )}
        {cancellable && (
          <div className="mt-5">
            <CancelOrderButton orderId={order.id} />
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="card p-5">
          <h3 className="text-sm font-semibold">Items</h3>
          <ul className="mt-3 divide-y divide-ink/5">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-3">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-canvas">
                  {i.image && <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium">{i.name}</p>
                  {i.variant && <p className="text-xs text-muted">{i.variant}</p>}
                  <p className="text-xs text-muted">Qty {i.quantity}</p>
                </div>
                <p className="text-sm font-medium">{formatINR(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          <div className="card p-5 text-sm">
            <h3 className="font-semibold">Price details</h3>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Shipping{order.deliveryMethod === "EXPRESS" ? " (express)" : ""}</dt><dd>{order.shipping === 0 ? "Free" : formatINR(order.shipping)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>-{formatINR(order.discount)}</dd></div>}
              <div className="flex justify-between border-t border-ink/10 pt-2 font-semibold"><dt>Total</dt><dd>{formatINR(order.total)}</dd></div>
            </dl>
          </div>

          <div className="card p-5 text-sm">
            <h3 className="font-semibold">Shipping address</h3>
            <p className="mt-2 leading-relaxed text-muted">
              {order.fullName}<br />
              {order.addressLine}<br />
              {order.city}, {order.state} - {order.pincode}<br />
              {order.mobile} · {order.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
