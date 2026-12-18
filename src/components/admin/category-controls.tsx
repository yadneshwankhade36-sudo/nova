"use client";

import { useActionState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { createCategoryAction, deleteCategoryAction, type AdminState } from "@/app/actions/admin";
import { Alert } from "@/components/ui/alert";

export function CategoryForm() {
  const [state, action, pending] = useActionState<AdminState, FormData>(createCategoryAction, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <h3 className="text-sm font-semibold">Add category</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="name" required placeholder="Name" aria-label="Category name" className="input" />
        <input name="slug" required pattern="[a-z0-9-]+" placeholder="slug" aria-label="Category slug" className="input" />
        <input name="image" placeholder="Image URL (optional)" aria-label="Category image URL" className="input" />
      </div>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && <Alert kind="success">{state.success}</Alert>}
      <button type="submit" disabled={pending} className="btn-primary !py-2 text-xs">{pending ? "Creating…" : "Create category"}</button>
    </form>
  );
}

export function DeleteCategoryButton({ id, name, disabled }: { id: string; name: string; disabled: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={disabled || pending}
      title={disabled ? "Move or delete its products first" : `Delete ${name}`}
      onClick={() => { if (confirm(`Delete category "${name}"?`)) start(() => { void deleteCategoryAction(id); }); }}
      className="rounded-full p-2 text-muted hover:bg-error/5 hover:text-error disabled:cursor-not-allowed disabled:opacity-30"
      aria-label={`Delete ${name}`}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
