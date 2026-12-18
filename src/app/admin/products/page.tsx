import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { DeleteProductButton } from "@/components/admin/delete-product-button";

export const metadata: Metadata = { title: "Admin · Products" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ include: { images: { take: 1 }, category: true }, orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Products <span className="text-muted">({products.length})</span></h2>
        <Link href="/admin/products/new" className="btn-primary !px-4 !py-2 text-xs"><Plus className="h-3.5 w-3.5" /> Add product</Link>
      </div>

      <div className="card overflow-hidden">
        <ul className="divide-y divide-ink/5">
          {products.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-4">
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-canvas">
                {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-medium">{p.name}</p>
                <p className="text-xs text-muted">{p.category.name} · {formatINR(p.price)}</p>
              </div>
              <span className={`chip shrink-0 ${p.stock === 0 ? "bg-error/10 text-error" : p.stock <= 10 ? "bg-amber-50 text-amber-700" : "bg-success/10 text-success"}`}>
                {p.stock} in stock
              </span>
              <div className="flex shrink-0 items-center gap-1">
                <Link href={`/admin/products/${p.id}/edit`} aria-label={`Edit ${p.name}`} className="rounded-full p-2 text-muted hover:bg-ink/5 hover:text-ink">
                  <Pencil className="h-4 w-4" />
                </Link>
                <DeleteProductButton id={p.id} name={p.name} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
