import { createAccountCartSync } from "@/lib/cart/account-cart-sync";
import {
  ACCOUNT_CART_KEY,
  emptyCart,
  GUEST_CART_KEY,
  onCartChange,
  useCart,
} from "@/lib/cart/cart-store";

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
    accountSync?.stop();
    openAccountCopy(userId);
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

function openAccountCopy(userId: string) {
  useCart.persist?.setOptions({ name: ACCOUNT_CART_KEY });
  useCart.persist?.rehydrate();
  // No copy yet, or one that belongs to another user.
  if (useCart.getState().userId !== userId) useCart.setState({ ...emptyCart(), userId });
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
