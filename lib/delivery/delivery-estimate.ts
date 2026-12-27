// A mock of a courier's serviceability check: the first digits of an Indian pincode name its postal
// zone (1), sub-zone (2) and sorting district (3), so the more digits match the workshop's pincode,
// the closer the address. A real courier API could replace this function and keep its shape.

// The workshop in Ramnagar (see the brand address).
export const WAREHOUSE_PINCODE = "244715";

// Working days on the road after dispatch, by how many leading digits match. Even next door it is
// one.
const transitDaysByMatch = [5, 3, 2, 1];

// Six digits, first one 1–8: 0 isn't used and 9 is the army postal service.
export const pincodePattern = /^[1-8]\d{5}$/;

export function transitDays(pincode: string) {
  let match = 0;
  while (match < 3 && pincode[match] === WAREHOUSE_PINCODE[match]) match++;
  return transitDaysByMatch[match];
}

// Counts working days from the day after `from`, skipping Sundays (the warehouse is closed then).
// Works on calendar dates in UTC, so the server's time zone doesn't shift the result.
export function addWorkingDays(from: Date, days: number) {
  const date = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  let left = days;
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (date.getUTCDay() !== 0) left--;
  }
  return date;
}

// Today's calendar date in India, as a UTC midnight, whatever the server's time zone.
export function todayInIndia(now: Date) {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" })
    .format(now)
    .split("-")
    .map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function estimateDelivery(pincode: string, dispatchDays: number, now: Date) {
  const transit = transitDays(pincode);
  const date = addWorkingDays(todayInIndia(now), dispatchDays + transit);
  return { dispatchDays, transitDays: transit, date };
}

// "1 working day", "3 days"
export const formatDays = (days: number, unit = "day") => `${days} ${unit}${days === 1 ? "" : "s"}`;

// "Tue, 6 Jan"
export const formatDeliveryDate = (date: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
