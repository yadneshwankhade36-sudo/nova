import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { randomBytes, scryptSync } from "node:crypto";
import path from "node:path";

try { process.loadEnvFile(".env"); } catch {}

const raw = process.env.DATABASE_URL ?? "file:./dev.db";
const url = raw.startsWith("file:")
  ? "file:" + path.resolve(process.cwd(), "prisma", raw.slice(5).replace(/^\.\//, ""))
  : raw;
const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

const categories = [
  { name: "Fashion", slug: "fashion", image: img("1434389677669-e08b4cac3105", 800), sortOrder: 1, description: "Everyday essentials and statement pieces." },
  { name: "Electronics", slug: "electronics", image: img("1496181133206-80ce9b88a853", 800), sortOrder: 2, description: "Tech that fits your life." },
  { name: "Accessories", slug: "accessories", image: img("1611652022419-a9419f74343d", 800), sortOrder: 3, description: "Finishing touches, thoughtfully made." },
  { name: "Home & Living", slug: "home-living", image: img("1586023492125-27b2c045efd7", 800), sortOrder: 4, description: "Warm, considered pieces for your space." },
  { name: "Beauty", slug: "beauty", image: img("1522338242992-e1a54906a8da", 800), sortOrder: 5, description: "Skincare and makeup that feel premium." },
  { name: "Lifestyle", slug: "lifestyle", image: img("1519710164239-da123dc03ef4", 800), sortOrder: 6, description: "Details that elevate the everyday." },
];

type P = {
  name: string;
  slug: string;
  cat: string;
  price: number;
  original: number;
  stock: number;
  rating: number;
  reviews: number;
  desc: string;
  imgs: string[];
  flags?: ("featured" | "best" | "new" | "trending")[];
  variants?: { name: string; values: string[]; stockEach: number }[];
};

const products: P[] = [
  { name: "Essential Cotton Tee", slug: "essential-cotton-tee", cat: "fashion", price: 79900, original: 129900, stock: 42, rating: 4.6, reviews: 214, desc: "A breathable, heavyweight cotton tee with a relaxed fit. Pre-shrunk and garment-dyed for a soft hand feel that improves with every wash.", imgs: ["1521572163474-6864f9cf17ab"], flags: ["best"], variants: [{ name: "Size", values: ["S", "M", "L", "XL"], stockEach: 10 }, { name: "Color", values: ["Black", "White", "Sand"], stockEach: 14 }] },
  { name: "Urban Runner Sneakers", slug: "urban-runner-sneakers", cat: "fashion", price: 349900, original: 599900, stock: 18, rating: 4.7, reviews: 342, desc: "Cushioned running-inspired sneakers with a breathable knit upper and durable rubber outsole. Built for city miles and everyday comfort.", imgs: ["1542291026-7eec264c27ff", "1600185365483-26d7a4cc7519"], flags: ["featured", "best"], variants: [{ name: "Size", values: ["7", "8", "9", "10", "11"], stockEach: 4 }] },
  { name: "Minimal White Sneakers", slug: "minimal-white-sneakers", cat: "fashion", price: 289900, original: 449900, stock: 25, rating: 4.5, reviews: 128, desc: "Clean leather sneakers that go with everything. A low-profile silhouette with a soft insole for all-day wear.", imgs: ["1491553895911-0055eca6402d"], variants: [{ name: "Size", values: ["7", "8", "9", "10"], stockEach: 6 }] },
  { name: "Classic Layer Jacket", slug: "classic-layer-jacket", cat: "fashion", price: 219900, original: 349900, stock: 15, rating: 4.4, reviews: 86, desc: "A versatile mid-weight jacket for layering through the season. Structured shoulders, roomy pockets and a matte finish.", imgs: ["1487222477894-8943e31ef7b2"], flags: ["new"], variants: [{ name: "Size", values: ["M", "L", "XL"], stockEach: 5 }] },
  { name: "Premium Leather Backpack", slug: "premium-leather-backpack", cat: "fashion", price: 199900, original: 329900, stock: 20, rating: 4.8, reviews: 173, desc: "Full-grain leather backpack with a padded laptop sleeve, magnetic closures and a suede-lined interior. Ages beautifully.", imgs: ["1553062407-98eeb64c6a62"], flags: ["featured"] },
  { name: "Wireless Noise-Cancel Headphones", slug: "wireless-nc-headphones", cat: "electronics", price: 499900, original: 899900, stock: 30, rating: 4.8, reviews: 512, desc: "Adaptive noise cancellation, 40-hour battery life and plush memory-foam ear cups. Tuned for balanced, detailed sound.", imgs: ["1505740420928-5e560c06d30e"], flags: ["featured", "best"] },
  { name: "Studio Headphones Pro", slug: "studio-headphones-pro", cat: "electronics", price: 649900, original: 999900, stock: 12, rating: 4.6, reviews: 145, desc: "Reference-grade studio headphones with a flat response, detachable cable and replaceable pads. For people who listen closely.", imgs: ["1583394838336-acd977736f90"] },
  { name: "Ultrabook Air 14", slug: "ultrabook-air-14", cat: "electronics", price: 6499900, original: 7999900, stock: 8, rating: 4.7, reviews: 98, desc: "A thin, light 14-inch laptop with an all-day battery, fast SSD storage and a crisp IPS display. Made to disappear into your bag.", imgs: ["1496181133206-80ce9b88a853"], flags: ["featured"] },
  { name: "Pro Laptop 16", slug: "pro-laptop-16", cat: "electronics", price: 9999900, original: 11999900, stock: 5, rating: 4.9, reviews: 67, desc: "A 16-inch workhorse for creators: high-resolution display, pro-grade chip and a backlit keyboard that means business.", imgs: ["1517336714731-489689fd1ca8"], flags: ["new"] },
  { name: "Flagship Smartphone X", slug: "flagship-smartphone-x", cat: "electronics", price: 3999900, original: 4999900, stock: 22, rating: 4.5, reviews: 289, desc: "A 6.7-inch edge-to-edge display, triple camera system and fast charging. The everyday flagship done right.", imgs: ["1511707171634-5f897ff02aa9"], flags: ["trending"], variants: [{ name: "Storage", values: ["128GB", "256GB", "512GB"], stockEach: 7 }] },
  { name: "Smart Watch Series 5", slug: "smart-watch-series-5", cat: "electronics", price: 699900, original: 1099900, stock: 26, rating: 4.4, reviews: 201, desc: "Health tracking, workout modes and week-long battery life in a slim aluminium case. Notifications at a glance.", imgs: ["1546868871-7041f2a55e12"], flags: ["trending"] },
  { name: "Mirrorless Camera Kit", slug: "mirrorless-camera-kit", cat: "electronics", price: 5499900, original: 6499900, stock: 6, rating: 4.8, reviews: 54, desc: "A compact mirrorless camera with a 24MP sensor, 4K video and a versatile kit lens. Start shooting the same day.", imgs: ["1526170375885-4d8ecf77b99f"], flags: ["new"] },
  { name: "Chronograph Watch", slug: "chronograph-watch", cat: "accessories", price: 549900, original: 899900, stock: 14, rating: 4.7, reviews: 187, desc: "A stainless-steel chronograph with a sapphire crystal and genuine leather strap. Quietly confident on any wrist.", imgs: ["1523275335684-37898b6baf30"], flags: ["featured", "best"] },
  { name: "Minimalist Watch", slug: "minimalist-watch", cat: "accessories", price: 329900, original: 549900, stock: 19, rating: 4.5, reviews: 96, desc: "Clean dial, slim case, mesh strap. Tells the time and nothing more, beautifully.", imgs: ["1524805444758-089113d48a6d"] },
  { name: "Aviator Sunglasses", slug: "aviator-sunglasses", cat: "accessories", price: 219900, original: 349900, stock: 33, rating: 4.3, reviews: 152, desc: "Classic aviator frames with polarized lenses and UV400 protection. Lightweight metal build.", imgs: ["1572635196237-14b3f281503f"], flags: ["best"] },
  { name: "Gold-Plated Chain", slug: "gold-plated-chain", cat: "accessories", price: 149900, original: 249900, stock: 40, rating: 4.4, reviews: 78, desc: "A delicate 18k gold-plated chain, nickel-free and tarnish-resistant. Layer it or wear it solo.", imgs: ["1611652022419-a9419f74343d"] },
  { name: "Pearl Drop Earrings", slug: "pearl-drop-earrings", cat: "accessories", price: 129900, original: 219900, stock: 35, rating: 4.6, reviews: 64, desc: "Freshwater pearl drops on gold vermeil hooks. Understated with a little occasion in them.", imgs: ["1573408301185-9146fe634ad0"], flags: ["new"] },
  { name: "Sculpted Lounge Chair", slug: "sculpted-lounge-chair", cat: "home-living", price: 1299900, original: 1899900, stock: 7, rating: 4.8, reviews: 41, desc: "A curved oak-frame lounge chair with bouclé upholstery. Made for the corner where you actually relax.", imgs: ["1485955900006-10f4d324d411"], flags: ["featured"] },
  { name: "Nordic Floor Lamp", slug: "nordic-floor-lamp", cat: "home-living", price: 449900, original: 699900, stock: 16, rating: 4.5, reviews: 58, desc: "Warm, diffused light from a linen shade on a solid ash base. Dimmable, with a foot switch.", imgs: ["1567538096630-e0c55bd6374c"], flags: ["trending"] },
  { name: "Linen Sofa 3-Seater", slug: "linen-sofa-3-seater", cat: "home-living", price: 3499900, original: 4599900, stock: 4, rating: 4.9, reviews: 22, desc: "Deep seats, feather-blend cushions and a removable linen cover. The living room centrepiece.", imgs: ["1586023492125-27b2c045efd7"] },
  { name: "Ceramic Vase Set", slug: "ceramic-vase-set", cat: "home-living", price: 189900, original: 299900, stock: 28, rating: 4.3, reviews: 47, desc: "A trio of hand-glazed stoneware vases in matte earth tones. Empty or with stems, they hold a shelf.", imgs: ["1616486338812-3dadae4b4ace"], flags: ["new"] },
  { name: "Indoor Ficus Plant", slug: "indoor-ficus-plant", cat: "home-living", price: 69900, original: 119900, stock: 50, rating: 4.2, reviews: 35, desc: "A low-maintenance ficus that brings life to any room. Ships in a nursery pot with care guide.", imgs: ["1507003211169-0a1dd7228f2d"] },
  { name: "Radiance Serum", slug: "radiance-serum", cat: "beauty", price: 129900, original: 199900, stock: 60, rating: 4.6, reviews: 321, desc: "A lightweight vitamin C serum that brightens and evens tone. Fragrance-free, for all skin types.", imgs: ["1571781926291-c477ebfd024b"], flags: ["best"] },
  { name: "Velvet Lipstick Set", slug: "velvet-lipstick-set", cat: "beauty", price: 99900, original: 159900, stock: 45, rating: 4.4, reviews: 189, desc: "Four transfer-proof velvet shades in a keepsake case. From bare nude to deep berry.", imgs: ["1596462502278-27bfdc403348"] },
  { name: "Hydra Face Cream", slug: "hydra-face-cream", cat: "beauty", price: 89900, original: 149900, stock: 55, rating: 4.5, reviews: 142, desc: "72-hour hydration with ceramides and hyaluronic acid. Rich but never greasy.", imgs: ["1556228720-195a672e8a03"] },
  { name: "Eau de Parfum Oud", slug: "eau-de-parfum-oud", cat: "beauty", price: 349900, original: 549900, stock: 21, rating: 4.7, reviews: 98, desc: "Amber, oud and a whisper of rose. A warm evening scent with impressive longevity.", imgs: ["1585386959984-a4155224a1ad", "1602143407151-7111542de6e8"], flags: ["featured"] },
  { name: "Blush Palette", slug: "blush-palette", cat: "beauty", price: 74900, original: 129900, stock: 38, rating: 4.3, reviews: 76, desc: "Three buildable, silky blush tones in one slim palette. Flatters a wide range of undertones.", imgs: ["1522335789203-aabd1fc54bc9"], flags: ["new"] },
  { name: "Curated Décor Set", slug: "curated-decor-set", cat: "lifestyle", price: 249900, original: 399900, stock: 12, rating: 4.5, reviews: 53, desc: "A styled mix of small objects for the home: tray, sculptural object and linen throw accents.", imgs: ["1600585154340-be6161a56a0c"], flags: ["trending"] },
  { name: "Reading Nook Bundle", slug: "reading-nook-bundle", cat: "lifestyle", price: 799900, original: 1199900, stock: 9, rating: 4.6, reviews: 31, desc: "Everything a quiet corner needs: side table, soft throw and a warm reading lamp.", imgs: ["1519710164239-da123dc03ef4"] },
];

async function main() {
  console.log("Seeding NOVA demo data...");

  for (const c of categories) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: { name: c.name, image: c.image, description: c.description, sortOrder: c.sortOrder }, create: c });
  }

  for (const p of products) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: p.cat } });
    const flags = p.flags ?? [];
    const data = {
      name: p.name, description: p.desc, price: p.price, originalPrice: p.original,
      stock: p.stock, rating: p.rating, reviewCount: p.reviews, categoryId: category.id,
      isFeatured: flags.includes("featured"), isBestSeller: flags.includes("best"),
      isNewArrival: flags.includes("new"), isTrending: flags.includes("trending"),
      soldCount: Math.round(p.reviews * 1.5),
    };
    const product = await prisma.product.upsert({ where: { slug: p.slug }, update: data, create: { ...data, slug: p.slug } });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.createMany({
      data: p.imgs.map((id, i) => ({ productId: product.id, url: img(id), alt: `${p.name}${i > 0 ? ` - view ${i + 1}` : ""}`, sortOrder: i })),
    });

    await prisma.productVariant.deleteMany({ where: { productId: product.id } });
    if (p.variants) {
      for (const v of p.variants) {
        for (const value of v.values) {
          await prisma.productVariant.create({ data: { productId: product.id, name: v.name, value, stock: v.stockEach } });
        }
      }
    }
  }

  // Demo accounts: passwords come from env or are generated and printed once.
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@nova.local";
  const adminPassword = process.env.ADMIN_PASSWORD ?? randomBytes(6).toString("base64url");
  const customerEmail = "customer@nova.demo";
  const customerPassword = process.env.CUSTOMER_PASSWORD ?? randomBytes(6).toString("base64url");

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: { email: adminEmail, name: "NOVA Admin", passwordHash: hashPassword(adminPassword), role: "ADMIN" },
  });
  const customer = await prisma.user.upsert({
    where: { email: customerEmail },
    update: {},
    create: { email: customerEmail, name: "Demo Customer", passwordHash: hashPassword(customerPassword) },
  });
  await prisma.wishlist.upsert({ where: { userId: customer.id }, update: {}, create: { userId: customer.id } });

  // A few reviews to make product pages feel real.
  const reviewTargets = await prisma.product.findMany({ where: { slug: { in: ["wireless-nc-headphones", "radiance-serum", "chronograph-watch"] } } });
  const snippets: Record<string, [number, string, string]> = {
    "wireless-nc-headphones": [5, "Incredible sound", "The noise cancellation is genuinely excellent and the battery lasts forever."],
    "radiance-serum": [4, "Visible glow", "Skin looks brighter after two weeks. Slightly pricey but a little goes far."],
    "chronograph-watch": [5, "Looks far more expensive", "The strap and finish feel premium. Gets compliments constantly."],
  };
  for (const p of reviewTargets) {
    const s = snippets[p.slug];
    if (!s) continue;
    await prisma.review.upsert({
      where: { productId_userId: { productId: p.id, userId: customer.id } },
      update: {},
      create: { productId: p.id, userId: customer.id, rating: s[0], title: s[1], comment: s[2] },
    });
  }

  await prisma.coupon.upsert({ where: { code: "NOVA10" }, update: {}, create: { code: "NOVA10", type: "PERCENT", value: 10, minSubtotal: 99900 } });
  await prisma.coupon.upsert({ where: { code: "FLAT200" }, update: {}, create: { code: "FLAT200", type: "FLAT", value: 20000, minSubtotal: 199900 } });

  console.log(`\n✓ Seeded ${categories.length} categories, ${products.length} products, coupons NOVA10 / FLAT200`);
  console.log(`\nDemo accounts (local development):`);
  console.log(`  Admin    ${adminEmail} / ${process.env.ADMIN_PASSWORD ? "(from ADMIN_PASSWORD)" : adminPassword}`);
  console.log(`  Customer ${customerEmail} / ${process.env.CUSTOMER_PASSWORD ? "(from CUSTOMER_PASSWORD)" : customerPassword}`);
  console.log("Re-run with the same passwords set in env to keep them stable.\n");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
