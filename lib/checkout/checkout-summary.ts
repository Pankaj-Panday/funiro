import type { CheckoutValues } from "@/lib/checkout/checkout-schema";

// One-line recaps shown when a section is closed. Empty until its required fields are filled.
export function summarizeContact({ fullName, mobile, email }: CheckoutValues) {
  if (![fullName, mobile, email].every((value) => value.trim())) return "";

  const number = mobile.trim();
  const formatted = `${number.slice(0, 5)} ${number.slice(5)}`.trim();

  return [fullName.trim(), `+91 ${formatted}`, email.trim()].join(" · ");
}

export function summarizeAddress({
  building,
  area,
  landmark,
  city,
  state,
  pincode,
}: CheckoutValues) {
  if (![building, area, city, state, pincode].every((value) => value.trim())) return "";

  return [building, area, landmark, city, `${state} ${pincode}`]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}
