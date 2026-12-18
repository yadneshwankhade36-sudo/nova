import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { CouponForm, DeleteCouponButton } from "@/components/admin/coupon-controls";

export const metadata: Metadata = { title: "Admin · Coupons" };
export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold">Coupons</h2>
      <CouponForm />
      <div className="card overflow-hidden">
        <ul className="divide-y divide-ink/5">
          {coupons.map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{c.code}</p>
                <p className="text-xs text-muted">
                  {c.type === "PERCENT" ? `${c.value}% off` : `${formatINR(c.value)} off`}
                  {c.minSubtotal > 0 && ` · min ${formatINR(c.minSubtotal)}`}
                  {` · used ${c.usedCount}${c.usageLimit ? `/${c.usageLimit}` : ""}`}
                  {c.expiresAt && ` · expires ${c.expiresAt.toLocaleDateString("en-IN")}`}
                </p>
              </div>
              <span className={`chip ${c.active ? "bg-success/10 text-success" : "bg-ink/5 text-muted"}`}>{c.active ? "Active" : "Inactive"}</span>
              <DeleteCouponButton id={c.id} code={c.code} />
            </li>
          ))}
          {coupons.length === 0 && <li className="p-6 text-center text-sm text-muted">No coupons yet.</li>}
        </ul>
      </div>
    </div>
  );
}
