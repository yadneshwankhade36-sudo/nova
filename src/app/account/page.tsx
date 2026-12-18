import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Package, Heart, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatINR } from "@/lib/money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";

export const metadata: Metadata = { title: "My Account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requireUser();
  const [orders, orderCount, addressCount, wishlistCount] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, include: { items: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.order.count({ where: { userId: user.id } }),
    prisma.address.count({ where: { userId: user.id } }),
    prisma.wishlistItem.count({ where: { wishlist: { userId: user.id } } }),
  ]);

  const stats = [
    { label: "Orders", value: orderCount, href: "/account/orders", icon: Package },
    { label: "Addresses", value: addressCount, href: "/account/addresses", icon: MapPin },
    { label: "Wishlist", value: wishlistCount, href: "/wishlist", icon: Heart },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-4 transition hover:shadow-lg">
            <s.icon className="h-5 w-5 text-gold" />
            <p className="mt-3 text-2xl font-semibold">{s.value}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      <section className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent orders</h2>
          <Link href="/account/orders" className="flex items-center gap-0.5 text-xs text-muted hover:text-ink">All orders <ChevronRight className="h-3 w-3" /></Link>
        </div>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No orders yet. <Link href="/shop" className="underline">Start shopping.</Link></p>
        ) : (
          <ul className="mt-3 divide-y divide-ink/5">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:opacity-75">
                  <span>
                    <span className="font-medium">{o.orderNumber}</span>
                    <span className="block text-xs text-muted">{o.items.length} item{o.items.length === 1 ? "" : "s"} · {formatINR(o.total)}</span>
                  </span>
                  <OrderStatusBadge status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
