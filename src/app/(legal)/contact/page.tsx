import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <h1>Contact us</h1>
      <p>We reply within one business day, usually faster.</p>
      <div className="mt-6 grid gap-4 not-prose sm:grid-cols-3">
        {[
          { icon: Mail, title: "Email", body: "support@nova.shop", href: "mailto:support@nova.shop" },
          { icon: Phone, title: "Phone", body: "+91 80 4000 0000", href: "tel:+918040000000" },
          { icon: MapPin, title: "Studio", body: "Indiranagar, Bengaluru 560038" },
        ].map((c) => (
          <div key={c.title} className="rounded-xl2 border border-ink/10 bg-canvas/60 p-5">
            <c.icon className="h-5 w-5 text-gold" />
            <p className="mt-3 text-xs uppercase tracking-widest text-muted">{c.title}</p>
            {c.href ? (
              <a href={c.href} className="mt-1 block text-sm font-medium hover:underline">{c.body}</a>
            ) : (
              <p className="mt-1 text-sm font-medium">{c.body}</p>
            )}
          </div>
        ))}
      </div>

      <h2>Common questions</h2>
      <Faq q="Where is my order?" a="Track it under Account → Orders. Every order shows its live status and full history." />
      <Faq q="How do I return something?" a="Returns are accepted within 7 days of delivery. Start from your order page or email support with your order number." />
      <Faq q="Do you ship across India?" a="Yes - all PIN codes serviced by our courier partners. Standard delivery is 3-5 business days, express is 1-2." />
      <Faq q="Is Cash on Delivery available?" a="Yes, COD is available on all orders. Online payment via Razorpay is available where configured." />
    </>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <details className="group border-b border-ink/10 py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
        {q}
        <span className="text-muted transition group-open:rotate-45">+</span>
      </summary>
      <p className="mt-2 text-sm text-ink/70">{a}</p>
    </details>
  );
}
