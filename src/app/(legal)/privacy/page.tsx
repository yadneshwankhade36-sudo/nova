import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>Last updated: December 2026. This policy explains what NOVA collects and why.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Account data</strong> - name, email, hashed password. Passwords are hashed with scrypt and never stored in plain text.</li>
        <li><strong>Order data</strong> - shipping address, phone, order items and payment status. Card details never touch our servers; online payments go through Razorpay.</li>
        <li><strong>Cart and wishlist</strong> - kept in our database, tied to your account or an anonymous cookie.</li>
        <li><strong>Newsletter email</strong> - only if you subscribe, one-click unsubscribe anytime.</li>
      </ul>
      <h2>What we do not do</h2>
      <ul>
        <li>We do not sell your personal data.</li>
        <li>We do not store payment credentials.</li>
        <li>We do not email you marketing you did not ask for.</li>
      </ul>
      <h2>Cookies</h2>
      <p>We use two functional cookies: a session cookie to keep you signed in and a cart cookie so a guest cart survives a refresh. No advertising trackers.</p>
      <h2>Your rights</h2>
      <p>You can access, correct or delete your data by contacting us. Deleting your account removes personal data; order records are kept where required by law.</p>
      <h2>Contact</h2>
      <p>Privacy questions: support@nova.shop</p>
    </>
  );
}
