import { describe, expect, it } from "vitest";

import { FREE_SHIPPING_THRESHOLD } from "@/constants/shared/brand.constants";
import type { CartItem } from "@/types/cart/cart.types";

import { getCartTotals } from "./cart-totals";

const makeItem = (price: number, quantity = 1, stock = 5): CartItem => ({
  id: `1-${price}`,
  productId: 1,
  variantId: price,
  slug: "oak-chair",
  name: "Oak chair",
  category: "Chairs",
  image: null,
  price,
  color: "Oak",
  colorHex: "#b08a5a",
  size: null,
  stock,
  quantity,
});

describe("getCartTotals", () => {
  it("leaves sold out items out of the count and the money", () => {
    const available = makeItem(1000, 2);

    expect(getCartTotals([available, makeItem(500, 3, 0)])).toEqual({
      ...getCartTotals([available]),
      hasSoldOut: true,
    });
  });

  it("says whether anything is sold out", () => {
    expect(getCartTotals([makeItem(1000)]).hasSoldOut).toBe(false);
    expect(getCartTotals([makeItem(1000, 1, 0)]).hasSoldOut).toBe(true);
  });

  it("charges nothing when everything is sold out", () => {
    expect(getCartTotals([makeItem(1000, 1, 0)])).toMatchObject({
      totalItems: 0,
      subtotal: 0,
      shipping: 0,
      total: 0,
    });
  });

  it("delivers free from the threshold", () => {
    expect(getCartTotals([makeItem(FREE_SHIPPING_THRESHOLD)])).toMatchObject({
      shipping: 0,
      toFreeShipping: 0,
    });
  });

  it("charges delivery below the threshold", () => {
    const totals = getCartTotals([makeItem(FREE_SHIPPING_THRESHOLD - 1)]);

    expect(totals.shipping).toBeGreaterThan(0);
    expect(totals.toFreeShipping).toBe(1);
  });

  it("doesn't count a sold out item towards free delivery", () => {
    const items = [makeItem(100), makeItem(FREE_SHIPPING_THRESHOLD, 1, 0)];

    expect(getCartTotals(items).toFreeShipping).toBe(FREE_SHIPPING_THRESHOLD - 100);
  });
});
