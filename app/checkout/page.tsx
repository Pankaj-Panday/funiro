import type { Metadata } from "next";

import CheckoutContents from "@/components/checkout/checkout-contents";
import FeaturesStrip from "@/components/shared/features-strip";

export const metadata: Metadata = {
  title: "Checkout | Funiro",
};

export default function CheckoutPage() {
  return (
    <>
      <CheckoutContents />
      <FeaturesStrip />
    </>
  );
}
