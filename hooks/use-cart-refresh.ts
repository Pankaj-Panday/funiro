import { useEffect } from "react";

import { variantIdSchema } from "@/lib/cart/cart-item-id";
import { loadAccountCart } from "@/lib/cart/cart-mode";
import { useCart } from "@/lib/cart/cart-store";
import { getCartProducts } from "@/lib/cart/get-cart-products";

async function refreshGuestCart() {
  const requestedIds = useCart.getState().items.map((item) => item.variantId);
  if (requestedIds.length === 0) return;

  // One bad id (hand-edited localStorage) would fail the whole request. It isn't sent, but still
  // counts as requested, so its item is dropped.
  const validIds = requestedIds.filter((id) => variantIdSchema.safeParse(id).success);

  try {
    const result = await getCartProducts(validIds);
    // Logged in while waiting: the answer is about the guest cart, which is no longer shown.
    if (useCart.getState().userId !== null) return;
    if (result.ok) useCart.getState().refresh(requestedIds, result.products);
  } catch (error) {
    // The saved copy stays on screen.
    console.error("cart refresh failed", error);
  }
}

// The cart in the browser is a saved copy, so this corrects it whenever it is shown.
export function useCartRefresh(active = true) {
  useEffect(() => {
    if (!active) return;
    if (!loadAccountCart()) refreshGuestCart();
  }, [active]);
}
