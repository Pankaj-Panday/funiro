import { useEffect } from "react";

import { useCart } from "@/lib/cart/cart-store";

// "Only 2 in stock, so we lowered your quantity to 2" is news once. Closing the cart, or leaving its
// page, counts as having seen it.
export function useLoweredNotes(shown = true) {
  useEffect(() => {
    if (!shown) return;
    return () => useCart.getState().clearLoweredNotes();
  }, [shown]);
}
