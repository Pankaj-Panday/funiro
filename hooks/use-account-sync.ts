import { useEffect } from "react";

import { authClient } from "@/lib/auth/auth-client";
import { isDemoEmail } from "@/lib/auth/is-demo-email";
import { loadAccountCart, showAccountCart, showGuestCart } from "@/lib/cart/cart-mode";
import { useCartStatus } from "@/lib/cart/cart-store";
import { markListFailed } from "@/lib/list-status";
import {
  loadAccountWishlist,
  showAccountWishlist,
  showGuestWishlist,
} from "@/lib/wishlist/wishlist-mode";
import { useWishlistStatus } from "@/lib/wishlist/wishlist-store";

// Shows the logged-in user's cart and wishlist, or the guest ones for guests and the shared demo
// accounts. Mounted once, in the header.
export function useAccountSync() {
  const { data: session, isPending, error } = authClient.useSession();
  const userId = session && !isDemoEmail(session.user.email) ? session.user.id : null;
  // A failed lookup says nothing about who is logged in.
  const hasFailed = !isPending && Boolean(error);
  const isKnown = !isPending && !error;

  useEffect(() => {
    if (hasFailed) {
      markListFailed(useCartStatus);
      markListFailed(useWishlistStatus);
    }
    if (!isKnown) return;

    if (userId) {
      showAccountCart(userId);
      showAccountWishlist(userId);
    } else {
      showGuestCart();
      showGuestWishlist();
    }
  }, [hasFailed, isKnown, userId]);

  // Both may have changed on another device in the meantime.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      loadAccountCart();
      loadAccountWishlist();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);
}
