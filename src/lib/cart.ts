import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const CART_COOKIE = "nova_cart";

const cartInclude = {
  items: { include: { product: { include: { images: { orderBy: { sortOrder: "asc" as const }, take: 1 } } }, variant: true } },
} as const;

export type FullCart = NonNullable<Awaited<ReturnType<typeof getCart>>>;

/** Read-only cart for pages. Guests are identified by the cart cookie. */
export async function getCart() {
  const [jar, user] = await Promise.all([cookies(), getCurrentUser()]);
  const token = jar.get(CART_COOKIE)?.value;

  const cart = user
    ? await prisma.cart.findFirst({ where: { userId: user.id }, include: cartInclude, orderBy: { updatedAt: "desc" } })
    : token
      ? await prisma.cart.findUnique({ where: { token }, include: cartInclude })
      : null;

  return cart;
}

/** Get-or-create cart. Only call from server actions / route handlers (sets a cookie). */
export async function ensureCart() {
  const [jar, user] = await Promise.all([cookies(), getCurrentUser()]);

  if (user) {
    const existing = await prisma.cart.findFirst({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
    if (existing) return existing;
    return prisma.cart.create({ data: { userId: user.id } });
  }

  const token = jar.get(CART_COOKIE)?.value;
  if (token) {
    const existing = await prisma.cart.findUnique({ where: { token } });
    if (existing) return existing;
  }
  const newToken = crypto.randomUUID();
  const cart = await prisma.cart.create({ data: { token: newToken } });
  jar.set(CART_COOKIE, newToken, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return cart;
}

/** Merge a guest cart into the user's cart after login. */
export async function mergeGuestCart(userId: string) {
  const jar = await cookies();
  const token = jar.get(CART_COOKIE)?.value;
  if (!token) return;

  const guestCart = await prisma.cart.findUnique({ where: { token }, include: { items: true } });
  if (!guestCart) return;

  let userCart = await prisma.cart.findFirst({ where: { userId } });
  if (!userCart) {
    await prisma.cart.update({ where: { id: guestCart.id }, data: { userId, token: null } });
  } else if (guestCart.id !== userCart.id) {
    for (const item of guestCart.items) {
      const existing = await prisma.cartItem.findFirst({
        where: { cartId: userCart.id, productId: item.productId, variantId: item.variantId },
      });
      if (existing) {
        await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: existing.quantity + item.quantity } });
      } else {
        await prisma.cartItem.create({ data: { cartId: userCart.id, productId: item.productId, variantId: item.variantId, quantity: item.quantity } });
      }
    }
    await prisma.cart.delete({ where: { id: guestCart.id } });
  }
  jar.delete(CART_COOKIE);
}

export function cartTotals(cart: FullCart | null) {
  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, i) => sum + (i.product.price + (i.variant?.priceDelta ?? 0)) * i.quantity, 0);
  return { count: items.reduce((n, i) => n + i.quantity, 0), subtotal };
}
