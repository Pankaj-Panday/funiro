import { FREE_SHIPPING_THRESHOLD } from "./brand.constants";

export const features = [
  {
    icon: "/assets/shared/trophyIcon.svg",
    name: "Solid Wood",
    description: "Built to last for years",
  },
  {
    icon: "/assets/shared/warrantyIcon.svg",
    name: "2-Year Warranty",
    description: "On every piece",
  },
  {
    icon: "/assets/shared/shippingIcon.svg",
    name: "Free Delivery",
    description: `Above ₹${FREE_SHIPPING_THRESHOLD.toLocaleString("en-IN")}`,
  },
  {
    icon: "/assets/shared/supportIcon.svg",
    name: "Real People",
    description: "Support, Mon–Sat",
  },
];
