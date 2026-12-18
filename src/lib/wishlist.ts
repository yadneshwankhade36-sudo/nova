import "server-only";
import { prisma } from "@/lib/db";

/** Product ids in the user's wishlist (for heart states in server components). */
export async function getWishlistProductIds(userId: string) {
  const wishlist = await prisma.wishlist.findUnique({ where: { userId }, include: { items: true } });
  return new Set(wishlist?.items.map((i) => i.productId) ?? []);
}
