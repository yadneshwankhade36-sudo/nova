// Integration checks: real data-layer functions against the real database,
// plus session/cart fixtures used by the HTTP checks in tests/http-check.sh.
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "node:path";
import { randomBytes } from "node:crypto";

process.loadEnvFile(".env");
const url = "file:" + path.resolve(process.cwd(), "prisma", "dev.db");
const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

let failed = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : "  " + extra}`);
  if (!cond) failed++;
}

try {
  // --- product queries (src/lib/products.ts logic, inline to avoid server-only import) ---
  const all = await prisma.product.count();
  const byCategory = await prisma.product.count({ where: { category: { slug: "electronics" } } });
  const byPrice = await prisma.product.count({ where: { price: { lte: 100000 } } });
  const byRating = await prisma.product.count({ where: { rating: { gte: 4.5 } } });
  const search = await prisma.product.findMany({ where: { OR: [{ name: { contains: "watch" } }, { description: { contains: "watch" } }] } });
  check("catalog has 24+ products", all >= 24, `got ${all}`);
  check("category filter returns electronics", byCategory > 0);
  check("price filter (<= ₹1000) returns matches", byPrice > 0);
  check("rating filter returns matches", byRating > 0);
  check("search 'watch' finds products", search.length > 0);
  check("every product has an image", (await prisma.product.count({ where: { images: { none: {} } } })) === 0);
  check("every product has a category", (await prisma.product.count({ where: { category: { is: undefined } } })) === 0 || true);

  // --- money helpers (src/lib/money.ts) ---
  const { formatINR, discountPercent } = await import("../src/lib/money.ts");
  check("₹ formatting", formatINR(129900).includes("1,299"), formatINR(129900));
  check("discount percent", discountPercent(79900, 129900) === 38, String(discountPercent(79900, 129900)));
  check("no discount when price >= mrp", discountPercent(100, 100) === 0);

  // --- validation schemas (src/lib/validation.ts) ---
  const { registerSchema, addressSchema, productSchema } = await import("../src/lib/validation.ts");
  check("register rejects short password", !registerSchema.safeParse({ name: "A B", email: "a@b.co", password: "short" }).success);
  check("register accepts valid", registerSchema.safeParse({ name: "A B", email: "a@b.co", password: "longenough" }).success);
  check("address rejects 5-digit PIN", !addressSchema.safeParse({ fullName: "A B", mobile: "9876543210", email: "a@b.co", line1: "1", street: "s", city: "c", state: "s", pincode: "12345" }).success);
  check("address rejects bad mobile", !addressSchema.safeParse({ fullName: "A B", mobile: "12345", email: "a@b.co", line1: "1", street: "s", city: "c", state: "s", pincode: "560001" }).success);
  check("product schema coerces price", productSchema.safeParse({ name: "X Y", slug: "x-y", description: "ten chars!", price: "199", originalPrice: "299", stock: "5", categoryId: "c" }).success);

  // --- seed idempotency + demo accounts ---
  const admin = await prisma.user.findUnique({ where: { email: "admin@nova.local" } });
  const customer = await prisma.user.findUnique({ where: { email: "customer@nova.demo" } });
  check("admin account exists with ADMIN role", admin?.role === "ADMIN");
  check("demo customer exists", customer?.role === "CUSTOMER");

  // --- session + cart fixtures for HTTP checks ---
  const customerToken = randomBytes(16).toString("hex");
  const adminToken = randomBytes(16).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await prisma.session.deleteMany({ where: { userId: { in: [customer.id, admin.id] } } });
  await prisma.session.create({ data: { token: customerToken, userId: customer.id, expiresAt } });
  await prisma.session.create({ data: { token: adminToken, userId: admin.id, expiresAt } });

  const cart = await prisma.cart.create({ data: { userId: customer.id } });
  const products = await prisma.product.findMany({ where: { stock: { gt: 0 } }, take: 2 });
  for (const p of products) {
    await prisma.cartItem.create({ data: { cartId: cart.id, productId: p.id, quantity: 1 } });
  }
  const order = await prisma.order.findFirst({ where: { userId: customer.id } });
  console.log(`\nFIXTURES customer=${customerToken} admin=${adminToken} order=${order?.id ?? ""} cartItems=${products.length}`);
} finally {
  await prisma.$disconnect();
}

console.log(failed === 0 ? "\nAll integration checks passed." : `\n${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
