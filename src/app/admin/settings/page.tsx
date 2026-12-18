import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatINR } from "@/lib/money";

export const metadata: Metadata = { title: "Admin · Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [products, orders, users, coupons] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.coupon.count(),
  ]);
  const razorpay = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && !process.env.RAZORPAY_KEY_ID.includes("xxxx"));

  const rows: [string, string][] = [
    ["Store name", "NOVA"],
    ["Currency", "INR (₹)"],
    ["Language", "English"],
    ["Database", process.env.DATABASE_URL?.startsWith("file:") ? "SQLite (local development)" : "PostgreSQL"],
    ["Products", String(products)],
    ["Orders", String(orders)],
    ["Users", String(users)],
    ["Coupons", String(coupons)],
    ["Free shipping threshold", formatINR(FREE_SHIPPING_THRESHOLD)],
    ["Standard shipping fee", formatINR(SHIPPING_FEE)],
    ["Razorpay", razorpay ? "Configured" : "Not configured (COD active)"],
    ["Session secret", process.env.SESSION_SECRET ? "Set" : "Missing - set SESSION_SECRET in .env"],
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold">Store settings</h2>
      <div className="card overflow-hidden">
        <dl className="divide-y divide-ink/5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Configuration is read from environment variables (.env). Payment keys, database connection and session secret are managed there -
        see .env.example. Store policies are editable in the source under src/app/(legal).
      </p>
    </div>
  );
}
