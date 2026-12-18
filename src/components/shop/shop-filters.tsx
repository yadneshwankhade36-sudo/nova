"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

const RATINGS = [4, 3, 2];

export function ShopFilters({ categories, minPrice, maxPrice }: { categories: { name: string; slug: string }[]; minPrice: number; maxPrice: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);

  const update = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
      next.delete("page");
      router.push(`/shop?${next.toString()}`);
    },
    [params, router],
  );

  const category = params.get("category") ?? "";
  const rating = params.get("rating") ?? "";
  const inStock = params.get("inStock") === "1";
  const onSale = params.get("onSale") === "1";
  const min = params.get("min") ?? "";
  const max = params.get("max") ?? "";
  const activeCount = [category, rating, inStock ? "1" : "", onSale ? "1" : "", min, max].filter(Boolean).length;

  const panel = (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink">Category</legend>
        <div className="space-y-1.5">
          <button type="button" onClick={() => update("category", null)} className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm ${!category ? "bg-ink text-white" : "hover:bg-ink/5"}`}>
            All
          </button>
          {categories.map((c) => (
            <button key={c.slug} type="button" onClick={() => update("category", c.slug)} className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm ${category === c.slug ? "bg-ink text-white" : "hover:bg-ink/5"}`}>
              {c.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink">Price (₹)</legend>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const next = new URLSearchParams(params.toString());
            const lo = String(fd.get("min") ?? "");
            const hi = String(fd.get("max") ?? "");
            lo ? next.set("min", lo) : next.delete("min");
            hi ? next.set("max", hi) : next.delete("max");
            next.delete("page");
            router.push(`/shop?${next.toString()}`);
          }}
          className="flex items-center gap-2"
        >
          <input name="min" defaultValue={min} inputMode="numeric" placeholder={String(minPrice)} aria-label="Minimum price" className="input !px-3 !py-2 text-xs" />
          <span className="text-muted">–</span>
          <input name="max" defaultValue={max} inputMode="numeric" placeholder={String(maxPrice)} aria-label="Maximum price" className="input !px-3 !py-2 text-xs" />
          <button type="submit" className="btn-primary !px-4 !py-2 text-xs">Go</button>
        </form>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink">Rating</legend>
        <div className="space-y-1.5">
          {RATINGS.map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="radio" name="rating" checked={rating === String(r)} onChange={() => update("rating", String(r))} className="accent-ink" />
              {r}★ & above
            </label>
          ))}
          {rating && (
            <button type="button" onClick={() => update("rating", null)} className="text-xs text-muted underline">
              Clear rating
            </button>
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink">Availability</legend>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={inStock} onChange={(e) => update("inStock", e.target.checked ? "1" : null)} className="accent-ink" /> In stock only
        </label>
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={onSale} onChange={(e) => update("onSale", e.target.checked ? "1" : null)} className="accent-ink" /> On discount
        </label>
      </fieldset>

      {activeCount > 0 && (
        <button type="button" onClick={() => router.push("/shop")} className="flex items-center gap-1 text-xs font-medium text-error underline">
          <X className="h-3 w-3" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-outline w-full !py-2.5 text-sm lg:hidden">
        <SlidersHorizontal className="h-4 w-4" /> Filters {activeCount > 0 && `(${activeCount})`}
      </button>

      <aside className="hidden lg:block">
        <div className="rounded-xl2 border border-ink/5 bg-white p-5 shadow-card">{panel}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close filters" className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-semibold">Filters</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 hover:bg-ink/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            {panel}
            <button type="button" onClick={() => setOpen(false)} className="btn-primary mt-6 w-full">Show results</button>
          </div>
        </div>
      )}
    </>
  );
}
