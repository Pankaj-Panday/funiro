import { createAccountCartSync } from "@/lib/cart/account-cart-sync";
import {
  ACCOUNT_CART_KEY,
  emptyCart,
  GUEST_CART_KEY,
  onCartChange,
  useCart,
} from "@/lib/cart/cart-store";
import type { CartItem } from "@/types/cart/cart.types";

// The store shows one of two carts: the guest's, kept only in the browser, or the logged-in
// user's, kept on the server. Null in guest mode.
let accountSync = resumeAccountCart();

onCartChange((variantIds, added) => accountSync?.change(variantIds, added));

// After a page load the account copy is shown at once. Nothing is sent until the session is known.
function resumeAccountCart() {
  const { userId } = useCart.getState();
  return userId ? createAccountCartSync(userId) : null;
}

export function showAccountCart(userId: string) {
  if (accountSync?.userId !== userId) {
    // Kept on screen until the account cart has loaded, so the cart doesn't flash empty.
    const guestItems = accountSync ? [] : useCart.getState().items;
    accountSync?.stop();
    openAccountCopy(userId, guestItems);
    accountSync = createAccountCartSync(userId);
  }
  accountSync.start();
}

export function showGuestCart() {
  accountSync?.stop();
  accountSync = null;
  openGuestCopy();
}

// Says whether there is an account cart to load.
export function loadAccountCart() {
  accountSync?.load();
  return accountSync !== null;
}

// In both functions below, `persist` is missing when the browser blocks localStorage.

function openAccountCopy(userId: string, guestItems: CartItem[]) {
  useCart.persist?.setOptions({ name: ACCOUNT_CART_KEY });
  useCart.persist?.rehydrate();

  const copyOwner = useCart.getState().userId;
  if (copyOwner === userId) return;
  // No copy yet, or one of another user, which is replaced by an empty cart.
  const items = copyOwner === null ? guestItems : [];
  useCart.setState({ ...emptyCart(), items, userId });
}

function openGuestCopy() {
  if (!useCart.persist) {
    if (useCart.getState().userId !== null) useCart.setState(emptyCart());
    return;
  }
  if (useCart.persist.getOptions().name === GUEST_CART_KEY) return;

  // Removed before the switch, and the guest cart is only read, so neither overwrites the other.
  useCart.persist.clearStorage();
  useCart.persist.setOptions({ name: GUEST_CART_KEY });
  useCart.persist.rehydrate();
}
