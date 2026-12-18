"use client";

import { useActionState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { subscribeNewsletterAction, type SimpleState } from "@/app/actions/account";

export function NewsletterForm() {
  const [state, action, pending] = useActionState<SimpleState, FormData>(subscribeNewsletterAction, null);

  return (
    <form action={action} className="mt-4">
      <div className="flex items-center gap-2 rounded-full border border-ink/15 bg-canvas/50 p-1 pl-4 focus-within:border-ink/40">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="Your email address"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted/70"
        />
        <button type="submit" disabled={pending} aria-label="Subscribe" className="rounded-full bg-ink p-2.5 text-white transition hover:bg-black/85 disabled:opacity-50">
          {state?.success ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
      {state?.error && <p className="mt-2 text-xs text-error">{state.error}</p>}
      {state?.success && <p className="mt-2 text-xs text-success">{state.success}</p>}
    </form>
  );
}
