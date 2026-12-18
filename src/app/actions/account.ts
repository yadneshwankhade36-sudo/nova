"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { addressSchema, newsletterSchema, reviewSchema } from "@/lib/validation";

export type SimpleState = { error?: string; success?: string } | null;

export async function saveAddressAction(_prev: SimpleState, formData: FormData): Promise<SimpleState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in first." };
  const parsed = addressSchema.safeParse(Object.fromEntries(addressSchema.keyof().options.map((k) => [k, formData.get(k)])));
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const id = String(formData.get("id") ?? "");
  if (id) {
    await prisma.address.updateMany({ where: { id, userId: user.id }, data: parsed.data });
  } else {
    await prisma.address.create({ data: { ...parsed.data, userId: user.id } });
  }
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { success: "Address saved." };
}

export async function deleteAddressAction(id: string) {
  const user = await getCurrentUser();
  if (!user) return;
  await prisma.address.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
}

export async function updateProfileAction(_prev: SimpleState, formData: FormData): Promise<SimpleState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in first." };
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return { error: "Name must be at least 2 characters." };
  await prisma.user.update({ where: { id: user.id }, data: { name } });
  revalidatePath("/account");
  return { success: "Profile updated." };
}

export async function cancelOrderAction(orderId: string): Promise<SimpleState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in first." };
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) return { error: "Order not found." };
  if (!["PENDING", "CONFIRMED", "PROCESSING"].includes(order.status)) {
    return { error: "This order can no longer be cancelled. Contact support." };
  }
  await prisma.$transaction(async (tx) => {
    for (const item of await tx.orderItem.findMany({ where: { orderId } })) {
      if (item.productId) {
        await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      }
    }
    await tx.order.update({ where: { id: orderId }, data: { status: "CANCELLED", paymentStatus: order.paymentStatus === "PAID" ? "REFUNDED" : order.paymentStatus } });
  });
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${orderId}`);
  return { success: "Order cancelled." };
}

export async function subscribeNewsletterAction(_prev: SimpleState, formData: FormData): Promise<SimpleState> {
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: "Enter a valid email." };
  await prisma.newsletterSubscription.upsert({ where: { email: parsed.data.email }, update: {}, create: { email: parsed.data.email } });
  return { success: "You're subscribed. Welcome to NOVA." };
}

export async function createReviewAction(_prev: SimpleState, formData: FormData): Promise<SimpleState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in to write a review." };
  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    title: formData.get("title") || undefined,
    comment: formData.get("comment") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  await prisma.review.upsert({
    where: { productId_userId: { productId: parsed.data.productId, userId: user.id } },
    update: { rating: parsed.data.rating, title: parsed.data.title, comment: parsed.data.comment },
    create: { ...parsed.data, userId: user.id },
  });

  const agg = await prisma.review.aggregate({ where: { productId: parsed.data.productId }, _avg: { rating: true }, _count: true });
  const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
  if (product) {
    await prisma.product.update({
      where: { id: product.id },
      // Seeded review counts are marketing figures; never shrink them below the real review count.
      data: { rating: agg._avg.rating ?? product.rating, reviewCount: Math.max(product.reviewCount, agg._count) },
    });
    revalidatePath(`/products/${product.slug}`);
  }
  return { success: "Thanks for your review." };
}
