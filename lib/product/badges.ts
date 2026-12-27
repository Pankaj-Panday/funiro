import { NEW_PRODUCT_DAYS } from "@/lib/shop/shop-filters";

// A card shows at most this many badges on its photo.
const MAX_BADGES = 2;
// "N left" shows from this many units down.
export const LOW_STOCK_LIMIT = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

export type ProductBadge = { kind: "low-stock" | "new"; label: string };

type BadgeFacts = {
  // Units of the variant the card shows.
  stock: number;
  createdAt: Date;
};

// The badges for a product card, most important first. The discount isn't one of them: it sits in
// the price line (getDiscountPercent).
export function getProductBadges({ stock, createdAt }: BadgeFacts, now: Date): ProductBadge[] {
  const badges: ProductBadge[] = [];

  // Running out matters more to a shopper than being new, so it comes first.
  if (stock > 0 && stock <= LOW_STOCK_LIMIT) {
    badges.push({ kind: "low-stock", label: `${stock} left` });
  }

  const ageInDays = (now.getTime() - createdAt.getTime()) / DAY_MS;
  if (ageInDays <= NEW_PRODUCT_DAYS) {
    badges.push({ kind: "new", label: "New" });
  }

  return badges.slice(0, MAX_BADGES);
}
