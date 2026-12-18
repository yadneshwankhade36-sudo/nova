/** Prices are stored as integer paise. ₹1 = 100 paise. */
export function formatINR(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}

export function discountPercent(price: number, originalPrice: number) {
  if (originalPrice <= 0 || price >= originalPrice) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export const FREE_SHIPPING_THRESHOLD = 99900; // ₹999
export const SHIPPING_FEE = 4900; // ₹49
