"use client";

import { useTransition } from "react";
import { XCircle } from "lucide-react";
import { cancelOrderAction } from "@/app/actions/account";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm("Cancel this order? Reserved stock will be released.")) {
          start(() => { void cancelOrderAction(orderId); });
        }
      }}
      className="btn-outline !border-error/40 !py-2 text-xs !text-error hover:!bg-error hover:!text-white"
    >
      <XCircle className="h-3.5 w-3.5" /> {pending ? "Cancelling…" : "Cancel order"}
    </button>
  );
}
