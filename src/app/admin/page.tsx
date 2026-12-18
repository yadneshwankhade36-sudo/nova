import type { Metadata } from "next";
import Link from "next/link";
import { IndianRupee, Package, ShoppingCart, Users, Clock, AlertTriangle, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";

export const metadata: Metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [revenue, orderCount, productCount, customerCount, pendingCount, lowStock, recentOrders] = await Promise.all([
    prisma.order.aggregate({ where: { status: { notIn: ["CANCELLED", "REFUNDED"] } }, _sum: { total: true } }),
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.product.findMany({ where: { stock: { lte: 10 } }, include: { images: { take: 1 } }, orderBy: { stock: "asc" }, take: 6 }),
    prisma.order.findMany({ include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const stats = [
    { label: "Total revenue", value: formatINR(revenue._sum.total ?? 0), icon: IndianRupee },
    { label: "Total orders", value: orderCount, icon: ShoppingCart },
    { label: "Products", value: productCount, icon: Package },
    { label: "Customers", value: customerCount, icon: Users },
    { label: "Pending orders", value: pendingCount, icon: Clock },
    { label: "Low stock", value: lowStock.length, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <s.icon className="h-4 w-4 text-gold" />
            <p className="mt-3 truncate text-xl font-semibold">{s.value}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="flex items-center gap-0.5 text-xs text-muted hover:text-ink">All <ChevronRight className="h-3 w-3" /></Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No orders yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/5">
              {recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="min-w-0">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.orderNumber}</Link>
                    <span className="block truncate text-xs text-muted">{o.user.name} · {formatINR(o.total)}</span>
                  </span>
                  <OrderStatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Low stock</h2>
            <Link href="/admin/products" className="flex items-center gap-0.5 text-xs text-muted hover:text-ink">Manage <ChevronRight className="h-3 w-3" /></Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-muted">All products are well stocked.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/5">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="line-clamp-1">{p.name}</span>
                  <span className={`chip ${p.stock === 0 ? "bg-error/10 text-error" : "bg-amber-50 text-amber-700"}`}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
