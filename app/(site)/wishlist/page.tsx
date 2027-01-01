import type { Metadata } from "next";

import FeaturesStrip from "@/components/shared/features-strip";
import PageBanner from "@/components/shared/page-banner";
import WishlistContents from "@/components/wishlist/wishlist-contents";

export const metadata: Metadata = {
  title: "Wishlist | Funiro",
};

export default function WishlistPage() {
  return (
    <>
      <PageBanner title="Wishlist" />
      <WishlistContents />
      <FeaturesStrip />
    </>
  );
}
