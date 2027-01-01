import { removeGuestCopy } from "@/lib/account-mode";
import { mergeGuestCart } from "@/lib/cart/account-cart";
import { CART_KEYS, useCart } from "@/lib/cart/cart-store";
import type { GuestCartLine } from "@/lib/cart/guest-cart-lines";

// Names the guest cart while it is being merged, so the server can tell a retry from a new cart.
const GUEST_CART_ID_KEY = "funiro-guest-cart-id";

// Moves the guest cart saved in this browser into the logged-in user's cart. When it fails, the
// copy and its id stay for the next try.
export async function mergeGuestCopy() {
  try {
    const lines = readGuestLines();
    if (lines.length === 0) return;

    const result = await mergeGuestCart(getGuestCartId(), lines);
    if (!result.ok) return;

    removeGuestCopy(useCart, CART_KEYS.guest);
    window.localStorage.removeItem(GUEST_CART_ID_KEY);
  } catch (error) {
    // Also when the browser blocks localStorage: then there is no copy to merge.
    console.error("guest cart merge failed", error);
  }
}

// The server checks the values; here they only need to have the right shape.
function readGuestLines(): GuestCartLine[] {
  const copy = JSON.parse(window.localStorage.getItem(CART_KEYS.guest) ?? "null");
  const items = copy?.state?.items;
  if (!Array.isArray(items)) return [];

  return items.map((item) => ({ variantId: item?.variantId, quantity: item?.quantity }));
}

function getGuestCartId() {
  const savedId = window.localStorage.getItem(GUEST_CART_ID_KEY);
  if (savedId) return savedId;

  const id = crypto.randomUUID();
  window.localStorage.setItem(GUEST_CART_ID_KEY, id);
  return id;
}
