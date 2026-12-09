import { Clock, MapPin, Phone } from "lucide-react";

import { brand } from "@/constants/shared/brand.constants";

export const contactDetails = [
  {
    icon: MapPin,
    title: "Address",
    lines: brand.addressLines,
  },
  {
    icon: Phone,
    title: "Phone",
    lines: [`Mobile: ${brand.phones.mobile}`, `Toll-free: ${brand.phones.tollFree}`],
  },
  {
    icon: Clock,
    title: "Working Time",
    lines: brand.hours,
  },
];
