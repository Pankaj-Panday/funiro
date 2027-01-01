import { describe, expect, it } from "vitest";

import type { CartItem, CartProductDetails } from "@/types/cart/cart.types";

import { fitQuantity, refreshCartItems } from "./refresh-cart-items";

const makeProduct = (
  variantId: number,
  changes: Partial<CartProductDetails> = {},
): CartProductDetails => ({
  id: `1-${variantId}`,
  productId: 1,
  variantId,
  slug: "oak-chair",
  name: "Oak chair",
  category: "Chairs",
  image: null,
  price: 1000,
  color: "Oak",
  colorHex: "#b08a5a",
  size: null,
  stock: 5,
  ...changes,
});

const makeItem = (variantId: number, quantity = 1): CartItem => ({
  ...makeProduct(variantId),
  quantity,
});

describe("fitQuantity", () => {
  it("keeps a quantity the stock covers", () => {
    expect(fitQuantity(3, 5)).toBe(3);
  });

  it("is capped at the stock", () => {
    expect(fitQuantity(8, 5)).toBe(5);
  });

  it("leaves the quantity as is when sold out", () => {
    expect(fitQuantity(3, 0)).toBe(3);
  });

  it("is 1 for a quantity that isn't a whole number of at least 1", () => {
    for (const quantity of [0, -2, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(fitQuantity(quantity, 5)).toBe(1);
      expect(fitQuantity(quantity, 0)).toBe(1);
    }
  });
});

describe("refreshCartItems", () => {
  it("takes the fresh details and keeps the quantity", () => {
    const fresh = makeProduct(10, { name: "Ash chair", price: 1200, stock: 9, image: "/ash.jpg" });

    expect(refreshCartItems([makeItem(10, 2)], [10], [fresh])).toEqual([
      { ...fresh, quantity: 2, lowered: false },
    ]);
  });

  it("fits the quantity to the fresh stock", () => {
    const [item] = refreshCartItems([makeItem(10, 4)], [10], [makeProduct(10, { stock: 2 })]);

    expect(item.quantity).toBe(2);
  });

  it("notes that it lowered the quantity", () => {
    const [item] = refreshCartItems([makeItem(10, 4)], [10], [makeProduct(10, { stock: 2 })]);

    expect(item.lowered).toBe(true);
  });

  it("keeps the lowered note on a second refresh", () => {
    const products = [makeProduct(10, { stock: 2 })];
    const once = refreshCartItems([makeItem(10, 4)], [10], products);
    const [item] = refreshCartItems(once, [10], products);

    expect(item).toMatchObject({ quantity: 2, lowered: true });
  });

  it("drops the lowered note once there is more stock than the quantity", () => {
    const lowered = { ...makeItem(10, 2), lowered: true };
    const [item] = refreshCartItems([lowered], [10], [makeProduct(10, { stock: 3 })]);

    expect(item.lowered).toBe(false);
  });

  it("has no lowered note when the stock covers the quantity", () => {
    const [item] = refreshCartItems([makeItem(10, 2)], [10], [makeProduct(10, { stock: 2 })]);

    expect(item.lowered).toBe(false);
  });

  it("has no lowered note for an invalid saved quantity", () => {
    const [item] = refreshCartItems([makeItem(10, 7.5)], [10], [makeProduct(10)]);

    expect(item.lowered).toBe(false);
  });

  it("has no lowered note on a sold out item", () => {
    const lowered = { ...makeItem(10, 2), lowered: true };
    const [item] = refreshCartItems([lowered], [10], [makeProduct(10, { stock: 0 })]);

    expect(item.lowered).toBe(false);
  });

  it("keeps a sold out item and its quantity", () => {
    const [item] = refreshCartItems([makeItem(10, 4)], [10], [makeProduct(10, { stock: 0 })]);

    expect(item).toMatchObject({ stock: 0, quantity: 4 });
  });

  it("keeps an item that wasn't requested untouched", () => {
    const added = makeItem(11, 2);

    expect(refreshCartItems([added], [10], [makeProduct(10)])).toEqual([added]);
  });

  it("drops a requested item missing from the reply", () => {
    expect(refreshCartItems([makeItem(10)], [10], [])).toEqual([]);
  });

  it("doesn't bring back an item removed after the request", () => {
    expect(refreshCartItems([], [10], [makeProduct(10)])).toEqual([]);
  });

  it("keeps the cart's order", () => {
    const items = [makeItem(12), makeItem(10), makeItem(11)];
    const products = [makeProduct(10), makeProduct(11), makeProduct(12)];

    const refreshed = refreshCartItems(items, [12, 10, 11], products);

    expect(refreshed.map((item) => item.variantId)).toEqual([12, 10, 11]);
  });
});
