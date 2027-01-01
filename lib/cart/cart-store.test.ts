import { beforeEach, describe, expect, it } from "vitest";

import { useCart } from "./cart-store";

const product = {
  id: 1,
  slug: "pahadi-storage-bed",
  name: "Pahadi storage bed",
  category: { name: "Beds" },
  images: [],
};
const variant = {
  id: 34,
  price: 32900,
  stock: 2,
  color: "Walnut finish",
  colorHex: "#5b3d29",
  size: "Queen",
};

describe("adding to the cart", () => {
  beforeEach(() => useCart.getState().clear());

  it("notes that the stock stopped the quantity from going up", () => {
    useCart.getState().addItem(product, variant, 2);
    useCart.getState().addItem(product, variant, 1);

    expect(useCart.getState().items[0]).toMatchObject({ quantity: 2, lowered: true });
  });

  it("has no note when the stock covers the new quantity", () => {
    useCart.getState().addItem(product, variant, 1);
    useCart.getState().addItem(product, variant, 1);

    expect(useCart.getState().items[0]).toMatchObject({ quantity: 2, lowered: false });
  });

  it("shows the note once, then keeps the lowered quantity", () => {
    useCart.getState().addItem(product, variant, 2);
    useCart.getState().addItem(product, variant, 1);
    useCart.getState().clearLoweredNotes();

    expect(useCart.getState().items[0]).toMatchObject({ quantity: 2, lowered: false });
  });
});
