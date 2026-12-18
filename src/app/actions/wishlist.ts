"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export type WishlistState = { error?: string; success?: string; added?: boolean } | null;

export async function toggleWishlistAction(productId: string): Promise<WishlistState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in to use your wishlist." };

  const wishlist = await prisma.wishlist.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
  const existing = await prisma.wishlistItem.findUnique({ where: { wishlistId_productId: { wishlistId: wishlist.id, productId } } });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    revalidatePath("/wishlist");
    return { success: "Removed from wishlist.", added: false };
  }
  await prisma.wishlistItem.create({ data: { wishlistId: wishlist.id, productId } });
  revalidatePath("/wishlist");
  return { success: "Added to wishlist.", added: true };
}
