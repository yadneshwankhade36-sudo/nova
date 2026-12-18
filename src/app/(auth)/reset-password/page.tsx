import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Reset Password" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ uid?: string; expires?: string; token?: string }> }) {
  const { uid, expires, token } = await searchParams;

  return (
    <>
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mb-6 text-sm text-muted">Reset links are valid for 30 minutes.</p>
      <ResetForm uid={uid ?? ""} expires={expires ?? ""} token={token ?? ""} />
    </>
  );
}
