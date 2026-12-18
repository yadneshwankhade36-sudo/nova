import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipping Policy" };

export default function ShippingPage() {
  return (
    <>
      <h1>Shipping Policy</h1>
      <h2>Charges</h2>
      <ul>
        <li>Standard shipping: ₹49, free on orders above ₹999.</li>
        <li>Express shipping: ₹99, 1-2 business days.</li>
      </ul>
      <h2>Delivery times</h2>
      <ul>
        <li>Standard: 3-5 business days after dispatch.</li>
        <li>Express: 1-2 business days after dispatch.</li>
        <li>Orders placed before 2 PM on a business day are usually dispatched the same day.</li>
      </ul>
      <h2>Coverage</h2>
      <p>We ship to all serviceable PIN codes in India through our courier partners. You will receive the tracking status on your order page.</p>
      <h2>Order tracking</h2>
      <p>Sign in and open <strong>Account → Orders</strong> to follow your order: Pending, Confirmed, Processing, Shipped, Out for delivery, Delivered.</p>
      <h2>Delays</h2>
      <p>Weather, festival seasons and courier issues can delay delivery. If your order is late, contact support with your order number and we will chase it.</p>
    </>
  );
}
