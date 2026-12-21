// Percent off, rounded. 0 when there is no higher compare-at price to compare with.
export function getDiscountPercent(price: number, compareAtPrice: number | null) {
  if (compareAtPrice === null || compareAtPrice <= price) {
    return 0;
  }

  return Math.round((1 - price / compareAtPrice) * 100);
}
