"use client";

import { useTransition } from "react";
import { updateOrderStatusAction, updatePaymentStatusAction } from "@/app/actions/admin";
import { STATUS_LABELS } from "@/components/account/order-status-badge";

const STATUSES = Object.keys(STATUS_LABELS);
const PAYMENTS = ["UNPAID", "PAID", "FAILED", "REFUNDED"];

export function AdminOrderControls({ orderId, status, paymentStatus }: { orderId: string; status: string; paymentStatus: string }) {
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`status-${orderId}`}>Order status</label>
      <select
        id={`status-${orderId}`}
        defaultValue={status}
        disabled={pending}
        onChange={(e) => start(() => { void updateOrderStatusAction(orderId, e.target.value); })}
        className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs outline-none focus:border-ink"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
        ))}
      </select>
      <label className="sr-only" htmlFor={`payment-${orderId}`}>Payment status</label>
      <select
        id={`payment-${orderId}`}
        defaultValue={paymentStatus}
        disabled={pending}
        onChange={(e) => start(() => { void updatePaymentStatusAction(orderId, e.target.value); })}
        className="rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs outline-none focus:border-ink"
      >
        {PAYMENTS.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </div>
  );
}
