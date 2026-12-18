"use client";

import { useActionState } from "react";
import { Star } from "lucide-react";
import { createReviewAction, type SimpleState } from "@/app/actions/account";
import { Alert } from "@/components/ui/alert";

export function ReviewForm({ productId, signedIn }: { productId: string; signedIn: boolean }) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(createReviewAction, null);

  if (!signedIn) {
    return <p className="text-sm text-muted">Sign in to write a review for this product.</p>;
  }

  return (
    <form action={action} className="card space-y-4 p-5">
      <input type="hidden" name="productId" value={productId} />
      <div>
        <span className="label">Your rating</span>
        <div className="flex gap-1">
          {[5, 4, 3, 2, 1].map((r) => (
            <label key={r} className="cursor-pointer">
              <input type="radio" name="rating" value={r} required className="peer sr-only" />
              <Star className="h-6 w-6 text-ink/20 transition peer-checked:fill-gold peer-checked:text-gold" />
              <span className="sr-only">{r} stars</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="review-title" className="label">Title (optional)</label>
        <input id="review-title" name="title" maxLength={80} className="input" placeholder="Sums it up in a line" />
      </div>
      <div>
        <label htmlFor="review-comment" className="label">Review (optional)</label>
        <textarea id="review-comment" name="comment" rows={3} maxLength={600} className="input resize-none" placeholder="What did you like or dislike?" />
      </div>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && <Alert kind="success">{state.success}</Alert>}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Posting…" : "Post review"}
      </button>
    </form>
  );
}
