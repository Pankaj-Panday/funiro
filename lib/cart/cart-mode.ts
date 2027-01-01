import { createAccountMode } from "@/lib/account-mode";
import { createAccountCartSync } from "@/lib/cart/account-cart-sync";
import { CART_KEYS, emptyCart, onCartChange, useCart, useCartStatus } from "@/lib/cart/cart-store";

const cartMode = createAccountMode({
  store: useCart,
  keys: CART_KEYS,
  getEmptyState: emptyCart,
  createSync: createAccountCartSync,
});

onCartChange((variantIds, added) => cartMode.getSync()?.change(variantIds, added));

export const showAccountCart = cartMode.showAccount;
export const loadAccountCart = cartMode.load;

export function showGuestCart() {
  cartMode.showGuest();
  useCartStatus.setState({ status: "ready" });
}
