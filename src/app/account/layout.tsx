import Link from "next/link";
import { Heart, Home, MapPin, Package, User, LogOut } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

const LINKS = [
  { href: "/account", label: "Overview", icon: Home },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/profile", label: "Profile", icon: User },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="container-nova py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Hello, {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm text-muted">{user.email}{user.role === "ADMIN" && " · Admin"}</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside>
          <nav aria-label="Account" className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-ink/75 transition hover:bg-white hover:text-ink hover:shadow-card">
                <l.icon className="h-4 w-4" /> {l.label}
              </Link>
            ))}
            {user.role === "ADMIN" && (
              <Link href="/admin" className="flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-gold transition hover:bg-white">
                <Package className="h-4 w-4" /> Admin dashboard
              </Link>
            )}
            <form action={logoutAction}>
              <button type="submit" className="flex w-full shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-ink/75 transition hover:bg-white hover:text-error">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </form>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
