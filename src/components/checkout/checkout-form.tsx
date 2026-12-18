"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard, Loader2, MapPin, Truck, Wallet } from "lucide-react";
import {
  createRazorpayOrderAction,
  placeCodOrderAction,
  validateCouponAction,
  verifyRazorpayPaymentAction,
  type CheckoutState,
} from "@/app/actions/checkout";
import { Alert } from "@/components/ui/alert";
import { formatINR, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/money";

type Address = { id: string; fullName: string; mobile: string; email: string; line1: string; street: string; city: string; state: string; pincode: string };

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const STEPS = [
  { id: 1, label: "Information", icon: MapPin },
  { id: 2, label: "Delivery", icon: Truck },
  { id: 3, label: "Payment", icon: CreditCard },
] as const;

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutForm({ addresses, subtotal, razorpayConfigured }: { addresses: Address[]; subtotal: number; razorpayConfigured: boolean }) {
  const [step, setStep] = useState(1);
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? "");
  const [delivery, setDelivery] = useState<"STANDARD" | "EXPRESS">("STANDARD");
  const [payment, setPayment] = useState<"COD" | "RAZORPAY">("COD");
  const [coupon, setCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ error?: string; code?: string; discount?: number } | null>(null);
  const [rzpError, setRzpError] = useState<string | null>(null);
  const [rzpPending, startRzp] = useTransition();
  const [couponPending, startCoupon] = useTransition();
  const [codState, codAction, codPending] = useActionState<CheckoutState, FormData>(placeCodOrderAction, null);
  const router = useRouter();

  const selected = addresses.find((a) => a.id === addressId) ?? addresses[0];
  const shipping = (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE) + (delivery === "EXPRESS" ? 9900 : 0);
  const discount = couponMsg?.discount ?? 0;
  const total = subtotal + shipping - discount;

  function applyCoupon() {
    startCoupon(async () => {
      const res = await validateCouponAction(coupon);
      setCouponMsg(res.error ? { error: res.error } : { code: res.code, discount: res.discount });
    });
  }

  function payWithRazorpay(formData: FormData) {
    setRzpError(null);
    startRzp(async () => {
      const res = await createRazorpayOrderAction(null, formData);
      if (!res || res.error) {
        setRzpError(res?.error ?? "Could not start Razorpay.");
        return;
      }
      const ok = await loadRazorpay();
      if (!ok || !window.Razorpay) {
        setRzpError("Could not load Razorpay checkout. Use COD instead.");
        return;
      }
      const rzp = new window.Razorpay({
        key: res.keyId,
        amount: res.amount,
        currency: "INR",
        name: "NOVA",
        description: `Order ${res.orderNumber}`,
        order_id: res.razorpayOrderId,
        prefill: { name: res.customer?.name, email: res.customer?.email, contact: res.customer?.contact },
        theme: { color: "#111111" },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verify = await verifyRazorpayPaymentAction({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          if (verify.error) {
            setRzpError(verify.error);
            return;
          }
          router.push(`/checkout/success?order=${res.orderNumber}`);
        },
      });
      rzp.open();
    });
  }

  return (
    <form
      action={payment === "COD" ? codAction : undefined}
      onSubmit={(e) => {
        if (payment === "RAZORPAY") {
          e.preventDefault();
          payWithRazorpay(new FormData(e.currentTarget));
        }
      }}
      className="grid gap-8 lg:grid-cols-[1fr_360px]"
    >
      <input type="hidden" name="couponCode" value={couponMsg?.code ?? ""} />
      <input type="hidden" name="deliveryMethod" value={delivery} />
      <input type="hidden" name="paymentMethod" value={payment} />

      <div className="space-y-6">
        {/* Stepper */}
        <ol className="flex items-center gap-2 text-xs">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => s.id < step && setStep(s.id)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition ${
                  step === s.id ? "bg-ink text-white" : step > s.id ? "bg-success/10 text-success" : "bg-ink/5 text-muted"
                }`}
              >
                {step > s.id ? <Check className="h-3.5 w-3.5" /> : <s.icon className="h-3.5 w-3.5" />}
                {s.label}
              </button>
              {i < STEPS.length - 1 && <span className="h-px w-4 bg-ink/15 sm:w-8" />}
            </li>
          ))}
        </ol>

        {/* Step 1: address */}
        <section className={step === 1 ? "" : "hidden"}>
          <div className="card space-y-4 p-5">
            <h2 className="text-base font-semibold">Shipping details</h2>
            {addresses.length > 0 && (
              <div className="space-y-2">
                {addresses.map((a) => (
                  <label key={a.id} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm transition ${addressId === a.id ? "border-ink bg-canvas/60" : "border-ink/10 hover:border-ink/30"}`}>
                    <input type="radio" name="addressPick" checked={addressId === a.id} onChange={() => setAddressId(a.id)} className="mt-1 accent-ink" />
                    <span>
                      <span className="font-medium">{a.fullName}</span> · {a.mobile}
                      <span className="mt-0.5 block text-xs text-muted">{a.line1}, {a.street}, {a.city}, {a.state} - {a.pincode}</span>
                    </span>
                  </label>
                ))}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="fullName" className="label">Full name</label><input id="fullName" name="fullName" required defaultValue={selected?.fullName ?? ""} className="input" /></div>
              <div><label htmlFor="mobile" className="label">Mobile number</label><input id="mobile" name="mobile" required inputMode="numeric" pattern="[6-9][0-9]{9}" defaultValue={selected?.mobile ?? ""} className="input" placeholder="10-digit number" /></div>
              <div className="sm:col-span-2"><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" required defaultValue={selected?.email ?? ""} className="input" /></div>
              <div><label htmlFor="line1" className="label">House / building</label><input id="line1" name="line1" required defaultValue={selected?.line1 ?? ""} className="input" /></div>
              <div><label htmlFor="street" className="label">Street</label><input id="street" name="street" required defaultValue={selected?.street ?? ""} className="input" /></div>
              <div><label htmlFor="city" className="label">City</label><input id="city" name="city" required defaultValue={selected?.city ?? ""} className="input" /></div>
              <div><label htmlFor="state" className="label">State</label><input id="state" name="state" required defaultValue={selected?.state ?? ""} className="input" /></div>
              <div><label htmlFor="pincode" className="label">PIN code</label><input id="pincode" name="pincode" required inputMode="numeric" pattern="[0-9]{6}" defaultValue={selected?.pincode ?? ""} className="input" /></div>
            </div>
            <button type="button" onClick={() => setStep(2)} className="btn-primary">Continue to delivery</button>
          </div>
        </section>

        {/* Step 2: delivery */}
        <section className={step === 2 ? "" : "hidden"}>
          <div className="card space-y-3 p-5">
            <h2 className="text-base font-semibold">Delivery method</h2>
            {([
              { id: "STANDARD", title: "Standard delivery", note: "3-5 business days", price: subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE },
              { id: "EXPRESS", title: "Express delivery", note: "1-2 business days", price: 9900 },
            ] as const).map((d) => (
              <label key={d.id} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 text-sm transition ${delivery === d.id ? "border-ink bg-canvas/60" : "border-ink/10 hover:border-ink/30"}`}>
                <span className="flex items-center gap-3">
                  <input type="radio" checked={delivery === d.id} onChange={() => setDelivery(d.id)} className="accent-ink" />
                  <span>
                    <span className="font-medium">{d.title}</span>
                    <span className="block text-xs text-muted">{d.note}</span>
                  </span>
                </span>
                <span className="font-medium">{d.price === 0 ? "Free" : formatINR(d.price)}</span>
              </label>
            ))}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setStep(1)} className="btn-outline">Back</button>
              <button type="button" onClick={() => setStep(3)} className="btn-primary">Continue to payment</button>
            </div>
          </div>
        </section>

        {/* Step 3: payment */}
        <section className={step === 3 ? "" : "hidden"}>
          <div className="card space-y-3 p-5">
            <h2 className="text-base font-semibold">Payment method</h2>
            <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition ${payment === "COD" ? "border-ink bg-canvas/60" : "border-ink/10 hover:border-ink/30"}`}>
              <input type="radio" checked={payment === "COD"} onChange={() => setPayment("COD")} className="accent-ink" />
              <Wallet className="h-4 w-4" />
              <span>
                <span className="font-medium">Cash on Delivery</span>
                <span className="block text-xs text-muted">Pay when your order arrives</span>
              </span>
            </label>
            <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition ${payment === "RAZORPAY" ? "border-ink bg-canvas/60" : "border-ink/10 hover:border-ink/30"} ${razorpayConfigured ? "" : "opacity-70"}`}>
              <input type="radio" checked={payment === "RAZORPAY"} onChange={() => setPayment("RAZORPAY")} className="accent-ink" />
              <CreditCard className="h-4 w-4" />
              <span>
                <span className="font-medium">Pay online with Razorpay</span>
                <span className="block text-xs text-muted">{razorpayConfigured ? "UPI, cards, netbanking - verified server-side" : "Not configured in this environment - add keys in .env"}</span>
              </span>
            </label>

            <div className="rounded-xl border border-ink/10 p-3">
              <label htmlFor="coupon" className="label">Coupon code</label>
              <div className="flex gap-2">
                <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="e.g. NOVA10" className="input" />
                <button type="button" onClick={applyCoupon} disabled={couponPending || !coupon.trim()} className="btn-outline shrink-0">
                  {couponPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                </button>
              </div>
              {couponMsg?.error && <p className="mt-1.5 text-xs text-error">{couponMsg.error}</p>}
              {couponMsg?.discount !== undefined && !couponMsg.error && (
                <p className="mt-1.5 text-xs text-success">Coupon {couponMsg.code} applied: -{formatINR(couponMsg.discount)}</p>
              )}
            </div>

            {(codState?.error || rzpError) && <Alert kind="error">{codState?.error ?? rzpError}</Alert>}

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setStep(2)} className="btn-outline">Back</button>
              <button type="submit" disabled={codPending || rzpPending} className="btn-primary flex-1">
                {(codPending || rzpPending) && <Loader2 className="h-4 w-4 animate-spin" />}
                {payment === "COD" ? "Place order · Pay on delivery" : `Pay ${formatINR(total)} with Razorpay`}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Summary */}
      <aside className="card h-fit p-5 lg:sticky lg:top-32">
        <h2 className="text-base font-semibold">Order summary</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{shipping === 0 ? <span className="text-success">Free</span> : formatINR(shipping)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-success"><dt>Coupon</dt><dd>-{formatINR(discount)}</dd></div>}
          <div className="flex justify-between border-t border-ink/10 pt-2.5 text-base font-semibold"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Prices in INR, inclusive of all taxes. By placing your order you agree to our Terms & Conditions.
        </p>
      </aside>
    </form>
  );
}
