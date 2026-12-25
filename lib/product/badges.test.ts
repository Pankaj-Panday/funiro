import { describe, expect, it } from "vitest";

import { getProductBadges } from "./badges";

const now = new Date("2026-12-25T12:00:00Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
const old = daysAgo(200);

describe("getProductBadges", () => {
  it("gives a well stocked old product no badges", () => {
    expect(getProductBadges({ stock: 20, createdAt: old }, now)).toEqual([]);
  });

  describe("N left", () => {
    it("shows from 5 units down", () => {
      expect(getProductBadges({ stock: 5, createdAt: old }, now)).toEqual([
        { kind: "low-stock", label: "5 left" },
      ]);
      expect(getProductBadges({ stock: 1, createdAt: old }, now)[0].label).toBe("1 left");
    });

    it("doesn't show at 6 units", () => {
      expect(getProductBadges({ stock: 6, createdAt: old }, now)).toEqual([]);
    });

    it("doesn't show when sold out", () => {
      expect(getProductBadges({ stock: 0, createdAt: old }, now)).toEqual([]);
    });
  });

  describe("New", () => {
    it("shows up to 30 days after the product was added", () => {
      expect(getProductBadges({ stock: 20, createdAt: daysAgo(0) }, now)).toEqual([
        { kind: "new", label: "New" },
      ]);
      expect(getProductBadges({ stock: 20, createdAt: daysAgo(30) }, now)).toEqual([
        { kind: "new", label: "New" },
      ]);
    });

    it("doesn't show from day 31", () => {
      expect(getProductBadges({ stock: 20, createdAt: daysAgo(31) }, now)).toEqual([]);
    });
  });

  it("puts N left before New", () => {
    expect(getProductBadges({ stock: 3, createdAt: daysAgo(5) }, now).map((b) => b.kind)).toEqual([
      "low-stock",
      "new",
    ]);
  });
});
