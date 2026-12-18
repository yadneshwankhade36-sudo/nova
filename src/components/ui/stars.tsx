import { Star } from "lucide-react";

export function Stars({ rating, count, className = "" }: { rating: number; count?: number; className?: string }) {
  const full = Math.round(rating);
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      <span className="flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={`h-3.5 w-3.5 ${i <= full ? "fill-gold text-gold" : "text-ink/20"}`} />
        ))}
      </span>
      <span className="text-xs text-muted">
        {rating.toFixed(1)}
        {count !== undefined && ` (${count})`}
      </span>
    </span>
  );
}
