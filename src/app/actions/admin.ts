"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { couponSchema, productSchema } from "@/lib/validation";

export type AdminState = { error?: string; success?: string } | null;

async function requireAdminAction() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

export async function saveProductAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdminAction();
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    price: formData.get("price"),
    originalPrice: formData.get("originalPrice"),
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    imageUrls: formData.get("imageUrls") || undefined,
    isFeatured: formData.get("isFeatured") === "on",
    isBestSeller: formData.get("isBestSeller") === "on",
    isNewArrival: formData.get("isNewArrival") === "on",
    isTrending: formData.get("isTrending") === "on",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const { imageUrls, ...rest } = parsed.data;
  const data = { ...rest, price: Math.round(rest.price * 100), originalPrice: Math.round(rest.originalPrice * 100) };

  const id = String(formData.get("id") ?? "");
  const duplicate = await prisma.product.findFirst({ where: { slug: data.slug, id: id ? { not: id } : undefined } });
  if (duplicate) return { error: "Another product already uses this slug." };

  const urls = (imageUrls ?? "").split(",").map((u) => u.trim()).filter(Boolean);

  const product = id
    ? await prisma.product.update({ where: { id }, data })
    : await prisma.product.create({ data });

  if (urls.length) {
    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: urls.map((url, i) => ({ productId: product.id, url, alt: `${product.name} image ${i + 1}`, sortOrder: i })),
    });
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath(`/products/${product.slug}`);
  redirect("/admin/products");
}

export async function deleteProductAction(id: string) {
  await requireAdminAction();
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  await requireAdminAction();
  const allowed = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "REFUNDED"];
  if (!allowed.includes(status)) return;
  await prisma.order.update({ where: { id: orderId }, data: { status } });
  revalidatePath("/admin/orders");
  revalidatePath(`/account/orders/${orderId}`);
}

export async function updatePaymentStatusAction(orderId: string, paymentStatus: string) {
  await requireAdminAction();
  if (!["UNPAID", "PAID", "FAILED", "REFUNDED"].includes(paymentStatus)) return;
  await prisma.order.update({ where: { id: orderId }, data: { paymentStatus } });
  revalidatePath("/admin/orders");
}

export async function createCouponAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdminAction();
  const parsed = couponSchema.safeParse({
    code: formData.get("code"),
    type: formData.get("type"),
    value: formData.get("value"),
    minSubtotal: formData.get("minSubtotal") || 0,
    usageLimit: formData.get("usageLimit") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const existing = await prisma.coupon.findUnique({ where: { code: parsed.data.code } });
  if (existing) return { error: "A coupon with this code already exists." };
  await prisma.coupon.create({ data: parsed.data });
  revalidatePath("/admin/coupons");
  return { success: "Coupon created." };
}

export async function deleteCouponAction(id: string) {
  await requireAdminAction();
  await prisma.coupon.delete({ where: { id } });
  revalidatePath("/admin/coupons");
}

export async function createCategoryAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdminAction();
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  if (name.length < 2 || !/^[a-z0-9-]+$/.test(slug)) return { error: "Name (2+) and a valid slug are required." };
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) return { error: "This slug already exists." };
  await prisma.category.create({ data: { name, slug, image: String(formData.get("image") ?? "") || null } });
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return { success: "Category created." };
}

export async function deleteCategoryAction(id: string) {
  await requireAdminAction();
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) return;
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}
