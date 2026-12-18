"use client";

import { useActionState, useTransition } from "react";
import { MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { deleteAddressAction, saveAddressAction, type SimpleState } from "@/app/actions/account";
import { Alert } from "@/components/ui/alert";
import { useState } from "react";

type Address = { id: string; fullName: string; mobile: string; email: string; line1: string; street: string; city: string; state: string; pincode: string };

export function AddressManager({ addresses }: { addresses: Address[] }) {
  const [editing, setEditing] = useState<Address | "new" | null>(addresses.length === 0 ? "new" : null);
  const [state, action, pending] = useActionState<SimpleState, FormData>(saveAddressAction, null);
  const [deletePending, startDelete] = useTransition();

  const current = editing === "new" ? null : editing;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Saved addresses</h2>
        {editing === null && (
          <button type="button" onClick={() => setEditing("new")} className="btn-outline !px-4 !py-2 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add address
          </button>
        )}
      </div>

      {addresses.length === 0 && editing === null && <p className="text-sm text-muted">No addresses saved yet.</p>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {addresses.map((a) => (
          <li key={a.id} className="card p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <p className="font-medium">{a.fullName} <span className="font-normal text-muted">· {a.mobile}</span></p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{a.line1}, {a.street}, {a.city}, {a.state} - {a.pincode}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => setEditing(a)} aria-label="Edit address" className="rounded-full p-2 hover:bg-ink/5"><Pencil className="h-3.5 w-3.5" /></button>
                <button
                  type="button"
                  aria-label="Delete address"
                  disabled={deletePending}
                  onClick={() => startDelete(() => { void deleteAddressAction(a.id); })}
                  className="rounded-full p-2 hover:bg-error/5 hover:text-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {editing !== null && (
        <form action={action} className="card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{current ? "Edit address" : "New address"}</h3>
            {addresses.length > 0 && (
              <button type="button" onClick={() => setEditing(null)} aria-label="Close form" className="rounded-full p-1.5 hover:bg-ink/5"><X className="h-4 w-4" /></button>
            )}
          </div>
          <input type="hidden" name="id" value={current?.id ?? ""} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="a-fullName" className="label">Full name</label><input id="a-fullName" name="fullName" required defaultValue={current?.fullName} className="input" /></div>
            <div><label htmlFor="a-mobile" className="label">Mobile</label><input id="a-mobile" name="mobile" required inputMode="numeric" pattern="[6-9][0-9]{9}" defaultValue={current?.mobile} className="input" /></div>
            <div className="sm:col-span-2"><label htmlFor="a-email" className="label">Email</label><input id="a-email" name="email" type="email" required defaultValue={current?.email} className="input" /></div>
            <div><label htmlFor="a-line1" className="label">House / building</label><input id="a-line1" name="line1" required defaultValue={current?.line1} className="input" /></div>
            <div><label htmlFor="a-street" className="label">Street</label><input id="a-street" name="street" required defaultValue={current?.street} className="input" /></div>
            <div><label htmlFor="a-city" className="label">City</label><input id="a-city" name="city" required defaultValue={current?.city} className="input" /></div>
            <div><label htmlFor="a-state" className="label">State</label><input id="a-state" name="state" required defaultValue={current?.state} className="input" /></div>
            <div><label htmlFor="a-pincode" className="label">PIN code</label><input id="a-pincode" name="pincode" required inputMode="numeric" pattern="[0-9]{6}" defaultValue={current?.pincode} className="input" /></div>
          </div>
          {state?.error && <Alert kind="error">{state.error}</Alert>}
          {state?.success && <Alert kind="success">{state.success}</Alert>}
          <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save address"}</button>
        </form>
      )}
    </div>
  );
}
