"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteProductAction } from "@/app/actions/admin";

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      aria-label={`Delete ${name}`}
      disabled={pending}
      onClick={() => {
        if (confirm(`Delete "${name}"? This cannot be undone.`)) start(() => { void deleteProductAction(id); });
      }}
      className="rounded-full p-2 text-muted transition hover:bg-error/5 hover:text-error disabled:opacity-40"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
