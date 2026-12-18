"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { ensureCart } from "@/lib/cart";

export type CartActionState = { error?: string; success?: string } | null;

function refresh() {
  revalidatePath("/", "layout");
}

export async function addToCartAction(productId: string, variantId?: string, quantity = 1): Promise<CartActionState> {
  const product = await prisma.product.findUnique({ where: { id: productId }, include: { variants: true } });
  if (!product) return { error: "Product not found." };
  if (product.stock <= 0) return { error: "This product is out of stock." };

  const variant = variantId ? product.variants.find((v) => v.id === variantId) : undefined;
  if (variantId && !variant) return { error: "Selected variant not found." };
  const available = variant ? Math.min(variant.stock, product.stock) : product.stock;

  const cart = await ensureCart();
  const existing = await prisma.cartItem.findFirst({ where: { cartId: cart.id, productId, variantId: variantId ?? null } });
  const desired = (existing?.quantity ?? 0) + quantity;
  if (desired > available) return { error: `Only ${available} left in stock.` };

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: desired } });
  } else {
    await prisma.cartItem.create({ data: { cartId: cart.id, productId, variantId: variantId ?? null, quantity } });
  }
  refresh();
  return { success: "Added to cart." };
}

export async function updateCartItemAction(itemId: string, quantity: number): Promise<CartActionState> {
  const item = await prisma.cartItem.findUnique({ where: { id: itemId }, include: { product: true, variant: true } });
  if (!item) return { error: "Cart item not found." };

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
    refresh();
    return { success: "Removed." };
  }
  const available = item.variant ? Math.min(item.variant.stock, item.product.stock) : item.product.stock;
  if (quantity > available) return { error: `Only ${available} left in stock.` };

  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
  refresh();
  return { success: "Updated." };
}

export async function removeCartItemAction(itemId: string): Promise<CartActionState> {
  await prisma.cartItem.delete({ where: { id: itemId } }).catch(() => null);
  refresh();
  return { success: "Removed." };
}
