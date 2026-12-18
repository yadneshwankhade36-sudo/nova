import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { AdminOrderControls } from "@/components/admin/admin-order-controls";
import { OrderStatusBadge } from "@/components/account/order-status-badge";

export const metadata: Metadata = { title: "Admin · Order" };
export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payments: true, user: { select: { id: true, name: true, email: true } } },
  });
  if (!order) notFound();

  return (
    <div className="space-y-4">
      <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink"><ArrowLeft className="h-3 w-3" /> All orders</Link>

      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="text-base font-semibold">{order.orderNumber}</h2>
          <p className="text-xs text-muted">{new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <div className="flex items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <AdminOrderControls orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="card p-5">
          <h3 className="text-sm font-semibold">Items</h3>
          <ul className="mt-3 divide-y divide-ink/5 text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3 py-2.5">
                <span>
                  {i.name} {i.variant && <span className="text-muted">({i.variant})</span>}
                  <span className="block text-xs text-muted">Qty {i.quantity} × {formatINR(i.price)}</span>
                </span>
                <span className="font-medium">{formatINR(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-ink/10 pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{order.shipping === 0 ? "Free" : formatINR(order.shipping)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount</dt><dd>-{formatINR(order.discount)}</dd></div>}
            <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatINR(order.total)}</dd></div>
          </dl>
        </div>

        <div className="space-y-4">
          <div className="card p-5 text-sm">
            <h3 className="font-semibold">Customer</h3>
            <p className="mt-2 text-muted">
              {order.user.name}<br />{order.user.email}<br />
              <Link href={`/admin/orders?q=${encodeURIComponent(order.user.email)}`} className="text-xs underline hover:text-ink">All orders from this customer</Link>
            </p>
          </div>
          <div className="card p-5 text-sm">
            <h3 className="font-semibold">Shipping address</h3>
            <p className="mt-2 leading-relaxed text-muted">
              {order.fullName}<br />{order.addressLine}<br />{order.city}, {order.state} - {order.pincode}<br />{order.mobile} · {order.email}
            </p>
          </div>
          <div className="card p-5 text-sm">
            <h3 className="font-semibold">Payment</h3>
            <p className="mt-2 text-muted">
              Method: {order.paymentMethod}<br />Status: {order.paymentStatus}
              {order.payments.map((p) => (
                <span key={p.id} className="block text-xs">
                  {p.provider} · {p.status} {p.razorpayPaymentId && `· ${p.razorpayPaymentId}`}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
