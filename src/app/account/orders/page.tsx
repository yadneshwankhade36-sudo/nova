import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatINR } from "@/lib/money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "My Orders" };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await prisma.order.findMany({ where: { userId: user.id }, include: { items: true }, orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold">My orders</h2>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Your order history will appear here." action={<Link href="/shop" className="btn-primary">Start shopping</Link>} />
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="card">
              <Link href={`/account/orders/${o.id}`} className="flex items-center justify-between gap-4 p-4 text-sm hover:opacity-75">
                <div>
                  <p className="font-medium">{o.orderNumber}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {o.items.length} item{o.items.length === 1 ? "" : "s"} · {formatINR(o.total)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={o.status} />
                  <ChevronRight className="h-4 w-4 text-muted" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
