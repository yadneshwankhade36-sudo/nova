"use client";

import { useActionState } from "react";
import { updateProfileAction, type SimpleState } from "@/app/actions/account";
import { Alert } from "@/components/ui/alert";

export function ProfileForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(updateProfileAction, null);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="profile-name" className="label">Full name</label>
        <input id="profile-name" name="name" defaultValue={name} required minLength={2} className="input" />
      </div>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && <Alert kind="success">{state.success}</Alert>}
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save changes"}</button>
    </form>
  );
}
