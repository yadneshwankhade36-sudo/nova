"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction, loginAction, registerAction, resetPasswordAction, type ActionState } from "@/app/actions/auth";
import { Alert } from "@/components/ui/alert";

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full">
      {pending ? "Please wait…" : children}
    </button>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="login-email" className="label">Email</label>
        <input id="login-email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="label">Password</label>
          <Link href="/forgot-password" className="mb-1.5 text-xs text-muted underline hover:text-ink">Forgot password?</Link>
        </div>
        <input id="login-password" name="password" type="password" required autoComplete="current-password" className="input" placeholder="••••••••" />
      </div>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      <Submit pending={pending}>Sign in</Submit>
      <p className="text-center text-sm text-muted">
        New to NOVA? <Link href="/register" className="font-medium text-ink underline">Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(registerAction, null);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="reg-name" className="label">Full name</label>
        <input id="reg-name" name="name" required minLength={2} maxLength={60} autoComplete="name" className="input" placeholder="Your name" />
      </div>
      <div>
        <label htmlFor="reg-email" className="label">Email</label>
        <input id="reg-email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="reg-password" className="label">Password</label>
        <input id="reg-password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" placeholder="At least 8 characters" />
      </div>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      <Submit pending={pending}>Create account</Submit>
      <p className="text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-medium text-ink underline">Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(forgotPasswordAction, null);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="forgot-email" className="label">Email</label>
        <input id="forgot-email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" />
      </div>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && (
        <Alert kind="success">
          <span className="break-all">{state.success}</span>
        </Alert>
      )}
      <Submit pending={pending}>Send reset link</Submit>
      <p className="text-center text-sm text-muted">
        <Link href="/login" className="underline">Back to sign in</Link>
      </p>
    </form>
  );
}

export function ResetForm({ uid, expires, token }: { uid: string; expires: string; token: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(resetPasswordAction, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="uid" value={uid} />
      <input type="hidden" name="expires" value={expires} />
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="reset-password" className="label">New password</label>
        <input id="reset-password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" placeholder="At least 8 characters" />
      </div>
      {state?.error && <Alert kind="error">{state.error}</Alert>}
      {state?.success && <Alert kind="success">{state.success}</Alert>}
      <Submit pending={pending}>Update password</Submit>
      <p className="text-center text-sm text-muted">
        <Link href="/login" className="underline">Back to sign in</Link>
      </p>
    </form>
  );
}
