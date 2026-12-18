import type { Metadata } from "next";

export const metadata: Metadata = { title: "Return Policy" };

export default function ReturnsPage() {
  return (
    <>
      <h1>Return Policy</h1>
      <h2>Window</h2>
      <p>Returns accepted within <strong>7 days of delivery</strong> for unused items with original tags and packaging.</p>
      <h2>How to return</h2>
      <ul>
        <li>Open your order under Account → Orders and use Cancel (before dispatch) or contact support with the order number.</li>
        <li>We arrange pickup where serviceable, or you can self-ship.</li>
        <li>Refunds are processed to the original payment method - 5-7 business days for prepaid orders, bank transfer for COD orders.</li>
      </ul>
      <h2>Not returnable</h2>
      <ul>
        <li>Beauty items that have been opened or used (hygiene).</li>
        <li>Items damaged after delivery or missing tags.</li>
      </ul>
      <h2>Damaged or wrong item?</h2>
      <p>That is on us. Report within 48 hours of delivery with photos, and you get a free replacement or full refund - no return fee.</p>
      <h2>Cancellations</h2>
      <p>Cancel free from your order page while the order is Pending, Confirmed or Processing. Cancelled orders release stock immediately.</p>
    </>
  );
}
