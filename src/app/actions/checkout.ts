"use server";

import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { checkoutSchema } from "@/lib/validation";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/money";

export type CheckoutState = { error?: string } | null;

type Priced = {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  couponCode: string | null;
  couponId: string | null;
};

async function priceCart(couponCode?: string): Promise<Priced | { error: string }> {
  const cart = await getCart();
  if (!cart || cart.items.length === 0) return { error: "Your cart is empty." };

  const subtotal = cart.items.reduce((sum, i) => sum + (i.product.price + (i.variant?.priceDelta ?? 0)) * i.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  let discount = 0;
  let couponId: string | null = null;
  let code: string | null = null;
  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
    if (!coupon || !coupon.active) return { error: "This coupon is not valid." };
    if (coupon.expiresAt && coupon.expiresAt < new Date()) return { error: "This coupon has expired." };
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return { error: "This coupon is no longer available." };
    if (subtotal < coupon.minSubtotal) return { error: `Coupon needs a minimum subtotal of ₹${coupon.minSubtotal / 100}.` };
    discount = coupon.type === "PERCENT" ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
    couponId = coupon.id;
    code = coupon.code;
  }

  return { subtotal, shipping, discount, total: subtotal + shipping - discount, couponCode: code, couponId };
}

function orderNumber() {
  return `NV-${Date.now().toString(36).toUpperCase()}${Math.floor(100 + Math.random() * 900)}`;
}

async function createOrder(formData: FormData, paymentMethod: "COD" | "RAZORPAY") {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to place an order." as const };

  const parsed = checkoutSchema.safeParse({
    fullName: formData.get("fullName"),
    mobile: formData.get("mobile"),
    email: formData.get("email"),
    line1: formData.get("line1"),
    street: formData.get("street"),
    city: formData.get("city"),
    state: formData.get("state"),
    pincode: formData.get("pincode"),
    paymentMethod,
    couponCode: formData.get("couponCode") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const data = parsed.data;

  const priced = await priceCart(data.couponCode);
  if ("error" in priced) return { error: priced.error };
  const express = formData.get("deliveryMethod") === "EXPRESS";
  if (express) priced.shipping += 9900;
  priced.total = priced.subtotal + priced.shipping - priced.discount;

  const cart = await getCart();
  if (!cart) return { error: "Your cart is empty." };

  try {
    // Transaction with stock re-check prevents overselling under concurrency.
    const order = await prisma.$transaction(async (tx) => {
      for (const item of cart.items) {
        const fresh = await tx.product.findUnique({ where: { id: item.productId } });
        if (!fresh || fresh.stock < item.quantity) {
          throw new Error(`${item.product.name} is out of stock.`);
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
        });
      }
      if (priced.couponId) {
        await tx.coupon.update({ where: { id: priced.couponId }, data: { usedCount: { increment: 1 } } });
      }
      const created = await tx.order.create({
        data: {
          orderNumber: orderNumber(),
          userId: user.id,
          paymentMethod,
          deliveryMethod: express ? "EXPRESS" : "STANDARD",
          paymentStatus: "UNPAID",
          subtotal: priced.subtotal,
          shipping: priced.shipping,
          discount: priced.discount,
          total: priced.total,
          couponCode: priced.couponCode,
          fullName: data.fullName,
          mobile: data.mobile,
          email: data.email,
          addressLine: `${data.line1}, ${data.street}`,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          items: {
            create: cart.items.map((i) => ({
              productId: i.productId,
              name: i.product.name,
              image: i.product.images[0]?.url ?? null,
              variant: i.variant ? `${i.variant.name}: ${i.variant.value}` : null,
              price: i.product.price + (i.variant?.priceDelta ?? 0),
              quantity: i.quantity,
            })),
          },
          payments: { create: { provider: paymentMethod, status: "PENDING", amount: priced.total } },
        },
      });
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return created;
    });
    return { order };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not place the order." };
  }
}

export async function placeCodOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const result = await createOrder(formData, "COD");
  if ("error" in result) return { error: result.error };
  redirect(`/checkout/success?order=${result.order.orderNumber}`);
}

export type RazorpayStart = {
  error?: string;
  orderNumber?: string;
  razorpayOrderId?: string;
  amount?: number;
  keyId?: string;
  customer?: { name: string; email: string; contact: string };
} | null;

export async function createRazorpayOrderAction(_prev: RazorpayStart, formData: FormData): Promise<RazorpayStart> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId.includes("xxxx")) {
    return { error: "Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env, or choose Cash on Delivery." };
  }

  const result = await createOrder(formData, "RAZORPAY");
  if ("error" in result) return { error: result.error };
  const order = result.order;

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({ amount: order.total, currency: "INR", receipt: order.orderNumber }),
  });
  if (!res.ok) return { error: "Could not create the Razorpay order. Try again or use COD." };
  const rzp = (await res.json()) as { id: string };

  await prisma.payment.updateMany({ where: { orderId: order.id }, data: { razorpayOrderId: rzp.id } });

  return {
    orderNumber: order.orderNumber,
    razorpayOrderId: rzp.id,
    amount: order.total,
    keyId,
    customer: { name: order.fullName, email: order.email, contact: order.mobile },
  };
}

export async function verifyRazorpayPaymentAction(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<{ error?: string }> {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return { error: "Razorpay is not configured." };

  const expected = createHmac("sha256", keySecret).update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(input.razorpaySignature);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { error: "Payment verification failed." };

  const payment = await prisma.payment.findFirst({ where: { razorpayOrderId: input.razorpayOrderId } });
  if (!payment) return { error: "Payment record not found." };

  await prisma.$transaction([
    prisma.payment.update({ where: { id: payment.id }, data: { status: "CAPTURED", razorpayPaymentId: input.razorpayPaymentId } }),
    prisma.order.update({ where: { id: payment.orderId }, data: { paymentStatus: "PAID", status: "CONFIRMED" } }),
  ]);
  return {};
}

export async function validateCouponAction(code: string): Promise<{ error?: string; discount?: number; code?: string }> {
  const priced = await priceCart(code);
  if ("error" in priced) return { error: priced.error };
  return { discount: priced.discount, code: priced.couponCode ?? undefined };
}
