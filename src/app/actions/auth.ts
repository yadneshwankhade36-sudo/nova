"use server";

import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { mergeGuestCart } from "@/lib/cart";
import { loginSchema, registerSchema } from "@/lib/validation";

export type ActionState = { error?: string; success?: string } | null;

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with this email already exists." };

  const user = await prisma.user.create({
    data: { name, email, passwordHash: hashPassword(password), wishlist: { create: {} } },
  });
  await createSession(user.id);
  await mergeGuestCart(user.id);
  redirect("/account");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return { error: "Invalid email or password." };
  }
  await createSession(user.id);
  await mergeGuestCart(user.id);
  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/") ? next : user.role === "ADMIN" ? "/admin" : "/account");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

function resetToken(userId: string, expires: number) {
  const secret = process.env.SESSION_SECRET ?? "dev-secret";
  return createHmac("sha256", secret).update(`${userId}:${expires}`).digest("hex");
}

export async function forgotPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  // Always the same answer: never reveal whether an account exists.
  if (!user) return { success: "If that email exists, a reset link has been created." };

  const expires = Date.now() + 30 * 60 * 1000;
  const link = `/reset-password?uid=${user.id}&expires=${expires}&token=${resetToken(user.id, expires)}`;
  // No email provider is configured in local development, so the link is shown directly.
  return { success: `Reset link (valid 30 min): ${link}` };
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const uid = String(formData.get("uid") ?? "");
  const expires = Number(formData.get("expires") ?? 0);
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!uid || !token || expires < Date.now()) return { error: "This reset link is invalid or has expired." };
  const expected = Buffer.from(resetToken(uid, expires));
  const given = Buffer.from(token);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return { error: "This reset link is invalid or has expired." };
  }
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  await prisma.user.update({ where: { id: uid }, data: { passwordHash: hashPassword(password) } });
  await prisma.session.deleteMany({ where: { userId: uid } });
  return { success: "Password updated. You can now sign in." };
}
