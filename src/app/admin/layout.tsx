import Link from "next/link";
import { LayoutDashboard, Package, ShoppingCart, Users, Tags, TicketPercent, Settings, Store, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="container-nova py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
          <p className="text-sm text-muted">Signed in as {admin.email}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/" className="btn-outline !px-4 !py-2 text-xs"><Store className="h-3.5 w-3.5" /> View store</Link>
          <form action={logoutAction}>
            <button type="submit" className="btn-outline !border-error/30 !px-4 !py-2 text-xs !text-error"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
          </form>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[210px_1fr]">
        <aside>
          <nav aria-label="Admin" className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm text-ink/75 transition hover:bg-white hover:text-ink hover:shadow-card">
                <l.icon className="h-4 w-4" /> {l.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
