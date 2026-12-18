import type { Metadata } from "next";
import { ForgotForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Forgot Password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">Forgot your password?</h1>
      <p className="mb-6 text-sm text-muted">
        Enter your email and we&apos;ll create a reset link. (No email service is configured in this environment, so the link is shown directly.)
      </p>
      <ForgotForm />
    </>
  );
}
