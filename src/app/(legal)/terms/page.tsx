import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <>
      <h1>Terms & Conditions</h1>
      <p>Last updated: December 2026. By using NOVA you agree to these terms.</p>
      <h2>Orders</h2>
      <ul>
        <li>An order is an offer to buy; it is accepted when we confirm it.</li>
        <li>Prices are in INR, inclusive of taxes, and may change without notice. The price at checkout is the price you pay.</li>
        <li>We may cancel orders for stock errors, payment failure or suspected fraud, and you will be refunded in full.</li>
      </ul>
      <h2>Payments</h2>
      <p>Cash on Delivery and Razorpay (UPI, cards, netbanking) are supported. Online payments are verified on our server before an order is marked paid.</p>
      <h2>Accounts</h2>
      <p>You are responsible for keeping your password safe and for activity under your account. Admin access is restricted to authorised staff.</p>
      <h2>Product information</h2>
      <p>We aim for accurate descriptions and photography, but colours can differ slightly by screen. Demo catalogue images are stock photography, not photographs of the exact unit shipped.</p>
      <h2>Returns</h2>
      <p>See the <a className="underline" href="/returns">Return Policy</a>. Returned items must be unused with original packaging.</p>
      <h2>Liability</h2>
      <p>To the maximum extent permitted by law, NOVA is not liable for indirect damages arising from use of the site. Our total liability per order is limited to the order value.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India, with courts in Bengaluru having jurisdiction.</p>
    </>
  );
}
