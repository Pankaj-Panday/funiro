import { describe, expect, it } from "vitest";

import { cleanGuestCartLines } from "./guest-cart-lines";

const line = (variantId: unknown, quantity: unknown) => ({ variantId, quantity });

describe("cleanGuestCartLines", () => {
  it("keeps valid lines in order, without their other fields", () => {
    const lines = [{ ...line(12, 2), price: 1 }, line(10, 1)];

    expect(cleanGuestCartLines(lines)).toEqual([line(12, 2), line(10, 1)]);
  });

  it("sums up a variant listed twice", () => {
    expect(cleanGuestCartLines([line(10, 2), line(11, 1), line(10, 3)])).toEqual([
      line(10, 5),
      line(11, 1),
    ]);
  });

  it("drops invalid lines and keeps the rest", () => {
    const invalid = [
      null,
      "10",
      {},
      line("10", 1),
      line(-1, 1),
      line(1.5, 1),
      line(10, 0),
      line(10, -2),
      line(10, 1.5),
      line(10, 1000),
      line(10, Number.NaN),
    ];

    expect(cleanGuestCartLines([...invalid, line(11, 1)])).toEqual([line(11, 1)]);
    expect(cleanGuestCartLines(invalid)).toEqual([]);
  });
});
