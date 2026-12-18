import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { ProfileForm } from "@/components/account/profile-form";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");

  return (
    <div className="card max-w-lg space-y-5 p-5">
      <div>
        <h2 className="text-base font-semibold">Profile</h2>
        <p className="mt-0.5 text-xs text-muted">Your account details.</p>
      </div>
      <div>
        <span className="label">Email</span>
        <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted">{user.email}</p>
      </div>
      <ProfileForm name={user.name} />
    </div>
  );
}
