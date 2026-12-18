// Route smoke test: `node tests/smoke.mjs` while the dev/prod server runs.
const BASE = process.env.BASE_URL ?? "http://localhost:3000";

const ROUTES = [
  "/", "/shop", "/shop?sort=price-asc&category=electronics", "/search?q=watch", "/categories",
  "/categories/fashion", "/products/wireless-nc-headphones", "/products/does-not-exist",
  "/cart", "/wishlist", "/checkout", "/login", "/register", "/forgot-password",
  "/account", "/account/orders", "/admin", "/admin/products", "/admin/orders",
  "/admin/customers", "/admin/categories", "/admin/coupons", "/admin/settings",
  "/about", "/contact", "/privacy", "/terms", "/shipping", "/returns",
  "/api/search?q=watch",
];

const EXPECTED = { "/products/does-not-exist": 404 };

let failed = 0;
for (const route of ROUTES) {
  try {
    const res = await fetch(BASE + route, { redirect: "manual" });
    const expected = EXPECTED[route] ?? [200, 307].includes(res.status) ? res.status : 200;
    const ok = res.status === expected || (route.startsWith("/account") || route.startsWith("/admin") || route === "/checkout" || route === "/wishlist") && res.status === 307;
    console.log(`${ok ? "PASS" : "FAIL"}  ${res.status}  ${route}`);
    if (!ok) failed++;
  } catch (e) {
    console.log(`FAIL  ERR  ${route}  (${e.message}) - is the server running?`);
    failed++;
  }
}

console.log(failed === 0 ? "\nAll routes responded." : `\n${failed} route(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
