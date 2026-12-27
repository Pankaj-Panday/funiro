import { describe, expect, it } from "vitest";

import {
  addWorkingDays,
  estimateDelivery,
  formatDays,
  formatDeliveryDate,
  pincodePattern,
  todayInIndia,
  transitDays,
} from "./delivery-estimate";

// Sunday 27 Dec 2026, 12:00 in India.
const sundayNoon = new Date("2026-12-27T06:30:00Z");

describe("transitDays", () => {
  it("adds fewer days the more leading digits match the workshop's 244715", () => {
    expect(transitDays("244001")).toBe(1); // same sorting district
    expect(transitDays("246001")).toBe(2); // same sub-zone
    expect(transitDays("226001")).toBe(3); // same zone (UP)
    expect(transitDays("400001")).toBe(5); // another zone (Mumbai)
  });
});

describe("pincodePattern", () => {
  it("takes six digits starting 1–8", () => {
    expect(pincodePattern.test("400001")).toBe(true);
    expect(pincodePattern.test("012345")).toBe(false);
    expect(pincodePattern.test("900001")).toBe(false);
    expect(pincodePattern.test("40001")).toBe(false);
  });
});

describe("addWorkingDays", () => {
  it("skips Sundays", () => {
    const saturday = new Date(Date.UTC(2026, 11, 26));
    // Sunday 27 is skipped: Mon 28 is day 1, Tue 29 day 2.
    expect(addWorkingDays(saturday, 2).toISOString().slice(0, 10)).toBe("2026-12-29");
  });
});

describe("todayInIndia", () => {
  it("uses India's date, not the server's", () => {
    // 20:00 UTC on the 27th is already the 28th in India.
    const late = new Date("2026-12-27T20:00:00Z");
    expect(todayInIndia(late).toISOString().slice(0, 10)).toBe("2026-12-28");
  });
});

describe("estimateDelivery", () => {
  it("adds the zone's transit days to the dispatch days and returns the date", () => {
    // Today is Sunday 27 Dec in India; 3 + 5 working days, Sundays skipped.
    const { dispatchDays, transitDays, date } = estimateDelivery("400001", 3, sundayNoon);
    expect(dispatchDays).toBe(3);
    expect(transitDays).toBe(5);
    expect(formatDeliveryDate(date)).toBe("Tue, 5 Jan");
  });
});

describe("formatDays", () => {
  it("uses the singular only for one", () => {
    expect(formatDays(1)).toBe("1 day");
    expect(formatDays(2, "working day")).toBe("2 working days");
  });
});
