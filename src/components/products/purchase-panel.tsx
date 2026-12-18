"use client";

import { Minus, Plus, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { addToCartAction } from "@/app/actions/cart";
import { AddToCartButton } from "@/components/products/add-to-cart-button";

type Variant = { id: string; name: string; value: string; stock: number };

export function PurchasePanel({ productId, variants, stock }: { productId: string; variants: Variant[]; stock: number }) {
  const [selected, setSelected] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [buyPending, startBuy] = useTransition();
  const router = useRouter();

  const available = useMemo(() => {
    const variant = variants.find((v) => v.id === selected);
    return variant ? Math.min(variant.stock, stock) : stock;
  }, [selected, variants, stock]);

  function buyNow() {
    startBuy(async () => {
      const res = await addToCartAction(productId, selected, quantity);
      if (!res?.error) router.push("/checkout");
    });
  }

  return (
    <div className="space-y-5">
      {variants.length > 0 && (
        <fieldset>
          <legend className="label">Select option</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelected(selected === v.id ? undefined : v.id)}
                disabled={v.stock <= 0}
                aria-pressed={selected === v.id}
                className={`rounded-full border px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  selected === v.id ? "border-ink bg-ink text-white" : "border-ink/15 hover:border-ink"
                }`}
              >
                {v.value}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <span className="label">Quantity</span>
        <div className="inline-flex items-center rounded-full border border-ink/15">
          <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Decrease quantity" className="p-3 disabled:opacity-30">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-medium" aria-live="polite">{quantity}</span>
          <button type="button" onClick={() => setQuantity((q) => Math.min(available, q + 1))} disabled={quantity >= available} aria-label="Increase quantity" className="p-3 disabled:opacity-30">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <AddToCartButton productId={productId} variantId={selected} quantity={quantity} outOfStock={available <= 0} className="btn-primary w-full" />

      <button type="button" onClick={buyNow} disabled={buyPending || available <= 0} className="btn-gold w-full disabled:opacity-50">
        <Zap className="h-4 w-4" /> {buyPending ? "Adding…" : "Buy Now"}
      </button>
    </div>
  );
}
