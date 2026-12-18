import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/products";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="container-nova py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Categories</h1>
      <p className="mt-1 text-sm text-muted">Six edits, one standard of quality.</p>
      <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.id} href={`/categories/${c.slug}`} className="group relative overflow-hidden rounded-xl2 bg-canvas">
            <div className="relative aspect-[4/3]">
              {c.image && (
                <Image src={c.image} alt={c.name} fill sizes="(max-width: 640px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h2 className="text-lg font-medium text-white">{c.name}</h2>
                {c.description && <p className="mt-0.5 line-clamp-1 text-xs text-white/75">{c.description}</p>}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
