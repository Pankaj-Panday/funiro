import type { Metadata } from "next";

import FeaturesStrip from "@/components/shared/features-strip";
import PageBanner from "@/components/shared/page-banner";
import WishlistContents from "@/components/wishlist/wishlist-contents";
import { getAllProductCards } from "@/lib/product/get-product-cards";

export const metadata: Metadata = {
  title: "Wishlist | Funiro",
};

// The page is built once and rebuilt at most every hour, like the home page.
export const revalidate = 3600;

export default async function WishlistPage() {
  const productCards = await getAllProductCards();

  return (
    <>
      <PageBanner title="Wishlist" />
      <WishlistContents products={productCards} />
      <FeaturesStrip />
    </>
  );
}
