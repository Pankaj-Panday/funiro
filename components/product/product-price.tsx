"use client";

import FormatPrice from "@/components/shared/format-price";
import { getDiscountPercent } from "@/lib/product/discount";

import { useProductSelection } from "./product-selection";

// The selected variant's price, with the original struck through when it is on sale.
export default function ProductPrice() {
  const { price, compareAtPrice } = useProductSelection().variant;
  const discountPercent = getDiscountPercent(price, compareAtPrice);

  return (
    <>
      <FormatPrice price={price} className="text-xl font-medium" />
      {compareAtPrice && discountPercent > 0 && (
        <>
          <s>
            <FormatPrice price={compareAtPrice} className="text-light text-sm" />
          </s>
          <span className="text-primary text-xs font-medium">−{discountPercent}%</span>
        </>
      )}
    </>
  );
}
