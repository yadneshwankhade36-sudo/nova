"use client";

import { Check, Loader2, ShoppingBag } from "lucide-react";
import { useState, useTransition } from "react";
import { addToCartAction } from "@/app/actions/cart";

export function AddToCartButton({
  productId,
  variantId,
  quantity = 1,
  outOfStock = false,
  className = "btn-primary w-full",
  label = "Add to Cart",
}: {
  productId: string;
  variantId?: string;
  quantity?: number;
  outOfStock?: boolean;
  className?: string;
  label?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  function add() {
    startTransition(async () => {
      const res = await addToCartAction(productId, variantId, quantity);
      setFeedback(res?.error ? { ok: false, message: res.error } : { ok: true, message: "Added to cart" });
      setTimeout(() => setFeedback(null), 2500);
    });
  }

  return (
    <div className="w-full">
      <button type="button" onClick={add} disabled={pending || outOfStock} className={className}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : feedback?.ok ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
        {outOfStock ? "Out of Stock" : feedback?.ok ? "Added" : label}
      </button>
      {feedback && !feedback.ok && <p className="mt-2 text-xs text-error">{feedback.message}</p>}
    </div>
  );
}
