import { useEffect } from "react";

import { variantIdSchema } from "@/lib/cart/cart-item-id";
import { useCart } from "@/lib/cart/cart-store";
import { getCartProducts } from "@/lib/cart/get-cart-products";

async function refreshCart() {
  const requestedIds = useCart.getState().items.map((item) => item.variantId);
  if (requestedIds.length === 0) return;

  // One bad id (hand-edited localStorage) would fail the whole request. It isn't sent, but still
  // counts as requested, so its item is dropped.
  const validIds = requestedIds.filter((id) => variantIdSchema.safeParse(id).success);

  try {
    const result = await getCartProducts(validIds);
    if (result.ok) useCart.getState().refresh(requestedIds, result.products);
  } catch (error) {
    // The saved copy stays on screen.
    console.error("cart refresh failed", error);
  }
}

// The saved cart is a copy from when each item was added, so this corrects it whenever it is shown.
export function useCartRefresh(active = true) {
  useEffect(() => {
    if (active) refreshCart();
  }, [active]);
}
