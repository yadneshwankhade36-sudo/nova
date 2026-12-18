import Link from "next/link";
import { Heart, Search, ShoppingBag, User } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { cartTotals, getCart } from "@/lib/cart";
import { prisma } from "@/lib/db";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { SearchBar } from "@/components/layout/search-bar";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/shop?sort=newest", label: "New Arrivals" },
  { href: "/shop?sort=best", label: "Best Sellers" },
];

export async function Header() {
  const [user, cart] = await Promise.all([getCurrentUser(), getCart()]);
  const { count } = cartTotals(cart);

  let wishCount = 0;
  if (user) {
    wishCount = await prisma.wishlistItem.count({ where: { wishlist: { userId: user.id } } });
  }

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink py-2 text-center text-[11px] font-medium uppercase tracking-widest text-white sm:text-xs">
        Free shipping on orders above ₹999 · Easy 7-day returns
      </div>
      <div className="border-b border-ink/10 bg-white/95 backdrop-blur">
        <div className="container-nova flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <MobileMenu nav={NAV} />
            <Link href="/" className="text-xl font-semibold tracking-[0.35em] text-ink">
              NOVA
            </Link>
          </div>

          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) => (
              <Link key={item.label} href={item.href} className="text-sm text-ink/80 transition-colors hover:text-ink">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden flex-1 justify-end md:flex lg:max-w-xs">
            <SearchBar />
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/search" aria-label="Search" className="rounded-full p-2.5 hover:bg-ink/5 md:hidden">
              <Search className="h-5 w-5" />
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="relative rounded-full p-2.5 hover:bg-ink/5">
              <Heart className="h-5 w-5" />
              {wishCount > 0 && <Badge count={wishCount} />}
            </Link>
            <Link href={user ? "/account" : "/login"} aria-label="Account" className="rounded-full p-2.5 hover:bg-ink/5">
              <User className="h-5 w-5" />
            </Link>
            <Link href="/cart" aria-label="Cart" className="relative rounded-full p-2.5 hover:bg-ink/5">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && <Badge count={count} />}
            </Link>
          </div>
        </div>
        <div className="container-nova pb-3 md:hidden">
          <SearchBar compact />
        </div>
      </div>
    </header>
  );
}

function Badge({ count }: { count: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink">
      {count > 99 ? "99+" : count}
    </span>
  );
}
