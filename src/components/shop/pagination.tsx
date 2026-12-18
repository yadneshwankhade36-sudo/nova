import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, pages, params }: { page: number; pages: number; params: Record<string, string | undefined> }) {
  if (pages <= 1) return null;

  const href = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) next.set(k, v);
    next.set("page", String(p));
    return `/shop?${next.toString()}`;
  };

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} className="rounded-full border border-ink/15 p-2.5 hover:border-ink" aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className="rounded-full border border-ink/5 p-2.5 text-ink/20"><ChevronLeft className="h-4 w-4" /></span>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm ${p === page ? "bg-ink text-white" : "hover:bg-ink/5"}`}
        >
          {p}
        </Link>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} className="rounded-full border border-ink/15 p-2.5 hover:border-ink" aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="rounded-full border border-ink/5 p-2.5 text-ink/20"><ChevronRight className="h-4 w-4" /></span>
      )}
    </nav>
  );
}
