import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { AdminOrderControls } from "@/components/admin/admin-order-controls";
import { STATUS_LABELS } from "@/components/account/order-status-badge";

export const metadata: Metadata = { title: "Admin · Orders" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;

  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q
        ? { OR: [{ orderNumber: { contains: q } }, { email: { contains: q } }, { fullName: { contains: q } }, { user: { name: { contains: q } } }] }
        : {}),
    },
    include: { items: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold">Orders <span className="text-muted">({orders.length})</span></h2>

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/orders" className={`chip border ${!status ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink"}`}>All</Link>
        {Object.entries(STATUS_LABELS).map(([s, label]) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={`chip border ${status === s ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink"}`}>
            {label}
          </Link>
        ))}
      </div>

      <form action="/admin/orders" className="flex max-w-md gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Search order no, customer, email…" className="input" />
        <button type="submit" className="btn-primary shrink-0 !px-4 !py-2 text-xs">Search</button>
      </form>

      <div className="card overflow-hidden">
        <ul className="divide-y divide-ink/5">
          {orders.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-1 text-sm font-medium hover:underline">
                  {o.orderNumber} <ChevronRight className="h-3 w-3" />
                </Link>
                <p className="truncate text-xs text-muted">
                  {o.user.name} · {o.items.length} item{o.items.length === 1 ? "" : "s"} · {formatINR(o.total)} ·{" "}
                  {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </p>
              </div>
              <AdminOrderControls orderId={o.id} status={o.status} paymentStatus={o.paymentStatus} />
            </li>
          ))}
          {orders.length === 0 && <li className="p-6 text-center text-sm text-muted">No orders match.</li>}
        </ul>
      </div>
    </div>
  );
}
