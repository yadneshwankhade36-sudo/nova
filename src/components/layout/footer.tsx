import Link from "next/link";
import { Instagram, Twitter, Youtube } from "lucide-react";
import { NewsletterForm } from "@/components/layout/newsletter-form";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All Products" },
      { href: "/categories", label: "Categories" },
      { href: "/shop?sort=newest", label: "New Arrivals" },
      { href: "/shop?sort=best", label: "Best Sellers" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/shipping", label: "Shipping Policy" },
      { href: "/returns", label: "Return Policy" },
      { href: "/account/orders", label: "Track Order" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About NOVA" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink/10 bg-white">
      <div className="container-nova grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link href="/" className="text-xl font-semibold tracking-[0.35em]">
            NOVA
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Premium multi-category shopping, thoughtfully curated. Fashion, electronics, home, beauty and lifestyle essentials
            designed for your everyday life.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="https://instagram.com" aria-label="Instagram" className="rounded-full border border-ink/10 p-2.5 transition hover:border-ink">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="https://twitter.com" aria-label="Twitter" className="rounded-full border border-ink/10 p-2.5 transition hover:border-ink">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="https://youtube.com" aria-label="YouTube" className="rounded-full border border-ink/10 p-2.5 transition hover:border-ink">
              <Youtube className="h-4 w-4" />
            </a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-ink">{col.title}</h3>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted transition hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="sm:col-span-2 lg:col-span-1">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-ink">Newsletter</h3>
          <p className="mt-4 text-sm text-muted">New drops and offers, once a month.</p>
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-ink/10">
        <div className="container-nova flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} NOVA. All rights reserved. Made in India.</p>
          <p className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/shipping" className="hover:text-ink">Shipping</Link>
            <Link href="/returns" className="hover:text-ink">Returns</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
