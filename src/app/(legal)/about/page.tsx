import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About NOVA" };

export default function AboutPage() {
  return (
    <>
      <h1>About NOVA</h1>
      <p>
        NOVA is a premium multi-category shopping platform built for modern Indian life. We curate fashion, electronics,
        accessories, home, beauty and lifestyle products with one standard: it should feel considered, work well and last.
      </p>
      <h2>What we believe</h2>
      <ul>
        <li><strong>Fewer, better things.</strong> Every product is selected, not scraped.</li>
        <li><strong>Honest pricing.</strong> Clear MRP, clear discounts, no dark patterns.</li>
        <li><strong>Fast, quiet service.</strong> Quick delivery, easy returns, real support.</li>
        <li><strong>Made for mobile.</strong> Most of our customers shop from a phone in one hand. The store is built around that.</li>
      </ul>
      <h2>Where we ship</h2>
      <p>Across India, with free standard shipping on orders above ₹999. See the <Link className="underline" href="/shipping">shipping policy</Link> for details.</p>
      <h2>Get in touch</h2>
      <p>Questions, feedback or partnership ideas? <Link className="underline" href="/contact">Contact us</Link> - a human reads every message.</p>
    </>
  );
}
