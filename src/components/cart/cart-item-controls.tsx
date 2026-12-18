"use client";

import { Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { removeCartItemAction, updateCartItemAction } from "@/app/actions/cart";

export function CartItemControls({ itemId, quantity, max }: { itemId: string; quantity: number; max: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function update(q: number) {
    startTransition(async () => {
      const res = await updateCartItemAction(itemId, q);
      setError(res?.error ?? null);
    });
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-ink/15">
          <button type="button" onClick={() => update(quantity - 1)} disabled={pending} aria-label="Decrease quantity" className="p-2 disabled:opacity-40">
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-8 text-center text-sm" aria-live="polite">{pending ? <Loader2 className="mx-auto h-3.5 w-3.5 animate-spin" /> : quantity}</span>
          <button type="button" onClick={() => update(quantity + 1)} disabled={pending || quantity >= max} aria-label="Increase quantity" className="p-2 disabled:opacity-40">
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <button type="button" onClick={() => update(0)} disabled={pending} aria-label="Remove item" className="rounded-full p-2 text-muted hover:bg-error/5 hover:text-error disabled:opacity-40">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-error">{error}</p>}
    </div>
  );
}
