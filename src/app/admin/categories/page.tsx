import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { CategoryForm, DeleteCategoryButton } from "@/components/admin/category-controls";

export const metadata: Metadata = { title: "Admin · Categories" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold">Categories</h2>
      <CategoryForm />
      <div className="card overflow-hidden">
        <ul className="divide-y divide-ink/5">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{c.name}</p>
                <p className="text-xs text-muted">/{c.slug} · {c._count.products} product{c._count.products === 1 ? "" : "s"}</p>
              </div>
              <DeleteCategoryButton id={c.id} name={c.name} disabled={c._count.products > 0} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
