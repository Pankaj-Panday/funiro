"use client";

import { useEffect } from "react";

import ProductGrid from "@/components/shared/product-grid";
import ProductGridSkeleton from "@/components/shared/product-grid-skeleton";
import { ButtonLink } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlistProducts } from "@/hooks/use-wishlist-products";
import { cn } from "@/lib/utils";
import { loadAccountWishlist } from "@/lib/wishlist/wishlist-mode";
import { useWishlist, useWishlistStatus } from "@/lib/wishlist/wishlist-store";

export default function WishlistContents() {
  const hydrated = useHydrated();

  // The saved list isn't known on the server, so stay hidden instead of flashing an empty state.
  return (
    <section className={cn("content-container mt-20 min-h-60", !hydrated && "invisible")}>
      <SavedProducts />
    </section>
  );
}

function SavedProducts() {
  const ids = useWishlist((state) => state.ids);
  const listStatus = useWishlistStatus((state) => state.status);
  const { products, isPending, hasFailed } = useWishlistProducts(ids);

  // The list may have changed on another device.
  useEffect(() => {
    loadAccountWishlist();
  }, []);

  if (products.length > 0) return <ProductGrid products={products} />;
  if (isPending) return <ProductGridSkeleton count={ids.length} />;

  if (hasFailed || listStatus === "failed") {
    return (
      <p role="alert" className="text-destructive text-sm">
        We couldn&apos;t load your wishlist. Please try again.
      </p>
    );
  }

  // Nothing saved in this browser, but the account may still have products.
  if (listStatus === "pending") return null;

  return (
    <div className="text-center">
      <p>Wishlist is empty</p>
      <ButtonLink href="/shop" variant="outline-primary" className="mt-6 h-11 px-8 text-sm">
        Continue Shopping
      </ButtonLink>
    </div>
  );
}
