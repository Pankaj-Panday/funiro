import { useEffect } from "react";

import { authClient } from "@/lib/auth/auth-client";
import { isDemoEmail } from "@/lib/auth/is-demo-email";
import { loadAccountCart, showAccountCart, showGuestCart } from "@/lib/cart/cart-mode";

// Shows the logged-in user's cart, or the guest cart for guests and the shared demo accounts.
// Mounted once, in the header.
export function useCartAccount() {
  const { data: session, isPending, error } = authClient.useSession();
  const userId = session && !isDemoEmail(session.user.email) ? session.user.id : null;
  // A failed lookup says nothing about who is logged in.
  const isKnown = !isPending && !error;

  useEffect(() => {
    if (!isKnown) return;
    if (userId) showAccountCart(userId);
    else showGuestCart();
  }, [isKnown, userId]);

  // The cart may have changed on another device in the meantime.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible") loadAccountCart();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);
}
