"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/constants";

export function SortSelect() {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("sort") ?? "featured";

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="hidden text-xs text-muted sm:block">Sort by</label>
      <select
        id="sort"
        value={current}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          e.target.value === "featured" ? next.delete("sort") : next.set("sort", e.target.value);
          next.delete("page");
          router.push(`/shop?${next.toString()}`);
        }}
        className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm outline-none focus:border-ink"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
