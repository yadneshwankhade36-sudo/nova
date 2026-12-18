import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";

export const metadata: Metadata = { title: "Admin · Customers" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER", ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {}) },
    include: { orders: { orderBy: { createdAt: "desc" } }, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold">Customers <span className="text-muted">({customers.length})</span></h2>
      <form className="max-w-md">
        <input name="q" defaultValue={q} placeholder="Search by name or email…" className="input" />
      </form>

      <div className="space-y-3">
        {customers.map((c) => {
          const spent = c.orders.filter((o) => !["CANCELLED", "REFUNDED"].includes(o.status)).reduce((s, o) => s + o.total, 0);
          return (
            <details key={c.id} className="card group p-5">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-sm">
                <span>
                  <span className="font-medium">{c.name}</span>
                  <span className="block text-xs text-muted">{c.email} · joined {new Date(c.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span>
                </span>
                <span className="text-xs text-muted">{c._count.orders} order{c._count.orders === 1 ? "" : "s"} · {formatINR(spent)} spent</span>
              </summary>
              {c.orders.length === 0 ? (
                <p className="mt-3 text-xs text-muted">No orders yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-ink/5 text-sm">
                  {c.orders.map((o) => (
                    <li key={o.id} className="flex items-center justify-between gap-2 py-2">
                      <span>{o.orderNumber} <span className="text-xs text-muted">· {formatINR(o.total)}</span></span>
                      <OrderStatusBadge status={o.status} />
                    </li>
                  ))}
                </ul>
              )}
            </details>
          );
        })}
        {customers.length === 0 && <p className="text-sm text-muted">No customers found.</p>}
      </div>
    </div>
  );
}
