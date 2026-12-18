"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleWishlistAction } from "@/app/actions/wishlist";

export function WishlistButton({ productId, wishlisted = false, className = "" }: { productId: string; wishlisted?: boolean; className?: string }) {
  const [active, setActive] = useState(wishlisted);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function toggle() {
    startTransition(async () => {
      const res = await toggleWishlistAction(productId);
      if (res?.error) {
        router.push("/login?next=/wishlist");
        return;
      }
      setActive(Boolean(res?.added));
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={`rounded-full bg-white/90 p-2.5 shadow-sm backdrop-blur transition hover:scale-105 disabled:opacity-60 ${className}`}
    >
      <Heart className={`h-4 w-4 transition-colors ${active ? "fill-error text-error" : "text-ink"}`} />
    </button>
  );
}
