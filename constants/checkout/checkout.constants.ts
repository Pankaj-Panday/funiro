import type { CheckoutValues } from "@/lib/checkout/checkout-schema";

export const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttarakhand",
  "Uttar Pradesh",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli",
  "Daman and Diu",
  "Delhi",
  "Lakshadweep",
  "Puducherry",
] as const;

export const paymentMethods = [
  { value: "card", label: "Credit or debit card" },
  { value: "upi", label: "UPI apps" },
  { value: "netbanking", label: "Net Banking" },
  { value: "cod", label: "Cash on delivery" },
] as const;

// The form opens one section at a time; Continue validates only that section's fields.
export const checkoutSections = [
  { id: "contact", number: "01", title: "Contact", fields: ["fullName", "mobile", "email"] },
  {
    id: "delivery",
    number: "02",
    title: "Delivery address",
    fields: ["building", "area", "landmark", "pincode", "city", "state"],
  },
  { id: "payment", number: "03", title: "Payment", fields: ["paymentMethod"] },
] as const satisfies readonly {
  id: string;
  number: string;
  title: string;
  fields: readonly (keyof CheckoutValues)[];
}[];

export type CheckoutSectionDef = (typeof checkoutSections)[number];
export type CheckoutSectionId = CheckoutSectionDef["id"];
