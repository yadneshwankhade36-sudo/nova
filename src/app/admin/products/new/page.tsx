import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { AdminProductForm } from "@/components/admin/admin-product-form";

export const metadata: Metadata = { title: "Admin · New Product" };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold">New product</h2>
      <AdminProductForm categories={categories} />
    </div>
  );
}
