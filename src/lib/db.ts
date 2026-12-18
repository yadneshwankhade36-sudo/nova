import "server-only";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// Prisma runs its WASM query compiler through a driver adapter, so no Rust
// engine binary is needed - this is what makes it work on Android/Termux.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Prisma CLI resolves file: URLs relative to prisma/, so do the same here.
function databaseUrl() {
  const raw = process.env.DATABASE_URL ?? "file:./dev.db";
  if (!raw.startsWith("file:")) return raw;
  const p = raw.slice(5);
  return "file:" + (p.startsWith("/") ? p : path.resolve(process.cwd(), "prisma", p.replace(/^\.\//, "")));
}

function createClient() {
  const adapter = new PrismaBetterSqlite3({ url: databaseUrl() });
  return new PrismaClient({ adapter, log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"] });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
