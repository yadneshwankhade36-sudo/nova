# NOVA - Premium Full-Stack E-Commerce Platform

A production-oriented, mobile-first e-commerce store for India, built with Next.js App Router, TypeScript, Tailwind CSS, Prisma and Zod. Prices in INR.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, Route Handlers, Server Actions) |
| UI | React 19, TypeScript, Tailwind CSS, Lucide icons |
| Database | Prisma ORM - SQLite locally, PostgreSQL-ready |
| Auth | Custom session auth (scrypt hashing, httpOnly cookies, DB sessions, roles) |
| Validation | Zod on every mutation (client forms + server actions) |
| Payments | Cash on Delivery + Razorpay (server-side order creation and signature verification) |

## Quick start

```bash
npm install        # 1. dependencies
npm run db:setup   # 2. create the database and seed demo data
npm run dev        # 3. open http://localhost:3000
```

`npm run db:setup` runs `prisma db push` (creates `prisma/dev.db`) and the seed script.

Demo credentials are printed by the seed (and set in `.env`):

- Customer: `customer@nova.demo` / `Nova-Customer-2026!`
- Admin: `admin@nova.local` / `Nova-Admin-2026!`

Change `ADMIN_PASSWORD` / `CUSTOMER_PASSWORD` in `.env` before re-seeding in any shared environment.

## Environment variables

See `.env.example`. The app works with COD and no external services. To enable online payments, add real Razorpay test keys:

```
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
```

Orders are only marked PAID after the Razorpay signature is verified on the server (HMAC-SHA256).

## PostgreSQL migration path

Local development uses SQLite so the app runs with zero setup. For PostgreSQL:

1. Edit `prisma/schema.prisma`: `provider = "postgresql"`.
2. Set `DATABASE_URL="postgresql://user:pass@host:5432/nova"` in `.env`.
3. `npx prisma db push && npm run db:seed` (or `prisma migrate dev` for versioned migrations).

Everything else is provider-agnostic.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run db:push` | Sync schema to the database |
| `npm run db:seed` | Idempotent seed (safe to re-run) |
| `npm run db:setup` | Push + seed |
| `node tests/smoke.mjs` | Route smoke test against a running server |

## Routes

**Storefront:** `/` `/shop` `/search` `/categories` `/categories/[slug]` `/products/[slug]` `/cart` `/wishlist` `/checkout` `/checkout/success`
**Auth:** `/login` `/register` `/forgot-password` `/reset-password`
**Account:** `/account` `/account/profile` `/account/addresses` `/account/orders` `/account/orders/[id]`
**Admin:** `/admin` `/admin/products` `/admin/products/new` `/admin/products/[id]/edit` `/admin/orders` `/admin/orders/[id]` `/admin/customers` `/admin/categories` `/admin/coupons` `/admin/settings`
**Info:** `/about` `/contact` `/privacy` `/terms` `/shipping` `/returns`

## How it works

- **Cart** lives in the database: guests get an anonymous cart cookie, signed-in users a user cart. On login the guest cart is merged.
- **Checkout** re-prices the cart server-side (never trusts the client), reserves stock in a transaction (no overselling), and writes the order + payment record atomically.
- **Admin** routes are protected server-side (`requireAdmin`), not just hidden buttons.
- **Search/filters/sort** are URL-driven query parameters over Prisma queries - shareable and paginated.

## Notes and limits

- Product photography is Unsplash stock imagery (real photography, not brand photos).
- Forgot-password shows the reset link on screen because no email provider is configured; plug an email service to deliver it.
- Rate limiting for sensitive endpoints is documented as a production step; this local build has none (single-user dev server).
