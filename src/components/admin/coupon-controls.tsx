"use client";

import { useActionState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { createCouponAction, deleteCouponAction, type AdminState } from "@/app/actions/admin";
import { Alert } from "@/components/ui/alert";

export function CouponForm() {
  const [state, action, pending] = useActionState<AdminState, FormData>(createCouponAction, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <h3 className="text-sm font-semibold">Create coupon</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input name="code" required placeholder="CODE" aria-label="Coupon code" className="input uppercase" />
        <select name="type" aria-label="Coupon type" className="input">
          <option value="PERCENT">Percent off</option>
          <option value="FLAT">Flat ₹ off</option>
        </select>
        <input name="value" required type="number" min="1" placeholder="Value (10 or 200)" aria-label="Coupon value" className="input" />
        <input name="minSubtotal" type="number" min="0" placeholder="Min subtotal (paise)" aria-label="Minimum subtotal in paise" className="input" />
        <input name="usageLimit" type="number" min="1" placeholder="Usage limit (optional)" aria-label="Usage limit" className="input" />
      </div>
      <p className="text-xs text-muted">Percent: value 1-100. Flat: value in paise (₹200 = 20000).</p>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && <Alert kind="success">{state.success}</Alert>}
      <button type="submit" disabled={pending} className="btn-primary !py-2 text-xs">{pending ? "Creating…" : "Create coupon"}</button>
    </form>
  );
}

export function DeleteCouponButton({ id, code }: { id: string; code: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => { if (confirm(`Delete coupon ${code}?`)) start(() => { void deleteCouponAction(id); }); }}
      aria-label={`Delete coupon ${code}`}
      className="rounded-full p-2 text-muted hover:bg-error/5 hover:text-error disabled:opacity-40"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
