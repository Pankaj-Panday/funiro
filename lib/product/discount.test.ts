import { describe, expect, it } from "vitest";

import { getDiscountPercent } from "./discount";

describe("getDiscountPercent", () => {
  it("rounds the percent off", () => {
    expect(getDiscountPercent(32900, 42900)).toBe(23);
    expect(getDiscountPercent(750, 1000)).toBe(25);
  });

  it("is 0 without a compare-at price", () => {
    expect(getDiscountPercent(32900, null)).toBe(0);
  });

  it("is 0 when the compare-at price isn't higher", () => {
    expect(getDiscountPercent(32900, 32900)).toBe(0);
    expect(getDiscountPercent(32900, 30000)).toBe(0);
  });
});
